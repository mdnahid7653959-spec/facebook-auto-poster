import {
  getQueue,
  setQueue,
  getQueueState,
  setQueueState,
  getGroups,
  setGroups,
  clearAllGroups,
  getPosts,
  setPosts,
  getTemplates,
  getSettings,
  updateSettings,
  getFacebookAccount,
  setFacebookAccount,
  getAutoJoinState,
  setAutoJoinState,
  getAutoJoinConfig,
  setAutoJoinConfig,
} from '../services/storage/chrome-storage';
import { normalizeSearchUrl } from '../services/facebook/auto-joiner-engine';
import { AutoJoinConfig, AutoJoinState } from '../types/auto-joiner';
import {
  calculateQueueStats,
  findNextExecutableItem,
  recordItemPosted,
  recordItemsPostedBatch,
  recordItemSkipped,
  recordItemFailed,
  updateItemStatus,
  createQueueItems,
} from '../services/queue/queue-engine';
import { formatPostWithTemplate, resolveSpintax } from '../services/template/template-engine';
import { deduplicateRepeatedCaption } from '../utils/text-styler';
import { logger } from '../services/logger/logger';
import { dispatchWebhookEvent } from '../services/webhook/webhook-service';
import {
  getDiscoveryProgress,
  setDiscoveryProgress,
  mergeDiscoveredGroups,
} from '../services/facebook/discovery-manager';
import { RuntimeMessage, ActivePostTabPayload, GroupDiscoveryResultPayload } from '../types/messages';
import { DiscoveryProgress, Group } from '../types/group';
import { Post } from '../types/post';
import { DEFAULT_SETTINGS, DEFAULT_TEMPLATES } from '../utils/constants';

console.log('[AGP:Background] Service Worker starting with Group Discovery...');

/**
 * Extension action fallback handler:
 * Preserves manifest `default_popup` so Android Kiwi Browser natively opens the popup UI
 * directly in a tab reliably even when the MV3 service worker is asleep.
 * If clicked without a popup bound, opens or focuses the popup UI tab.
 */
if (typeof chrome !== 'undefined' && chrome.action?.onClicked) {
  chrome.action.onClicked.addListener(async () => {
    const targetUrl = chrome.runtime.getURL('src/pages/popup/index.html');
    try {
      const existingTabs = await chrome.tabs.query({});
      const found = existingTabs.find(t => t.url && t.url.includes('/pages/popup/index.html'));
      if (found?.id) {
        await chrome.tabs.update(found.id, { active: true });
      } else {
        await chrome.tabs.create({ url: targetUrl, active: true });
      }
    } catch (err) {
      console.error('[AGP:Background] Failed to switch/create popup tab:', err);
      try {
        await chrome.tabs.create({ url: targetUrl, active: true });
      } catch (_) {}
    }
  });
}

function getContentScriptFiles(): { isolated: string; mainWorld?: string } {
  try {
    const scripts = chrome.runtime.getManifest?.()?.content_scripts || [];
    const isolated = scripts[0]?.js?.[0] || 'facebook-content.js';
    const mainWorld = scripts[1]?.js?.[0];
    return { isolated, mainWorld };
  } catch {
    return { isolated: 'facebook-content.js' };
  }
}

async function ensureTabHasContentScript(tabId: number): Promise<boolean> {
  const isReady = await new Promise<boolean>(resolve => {
    try {
      chrome.tabs.sendMessage(tabId, { type: 'CHECK_FACEBOOK_SESSION' }, res => {
        resolve(!chrome.runtime.lastError && Boolean(res?.success));
      });
    } catch {
      resolve(false);
    }
  });
  if (isReady) return true;

  if (!chrome.scripting?.executeScript) return false;
  const { isolated, mainWorld } = getContentScriptFiles();
  try {
    if (mainWorld) {
      await chrome.scripting
        .executeScript({
          target: { tabId },
          files: [mainWorld],
          world: 'MAIN',
        })
        .catch(() => {});
    }
    await chrome.scripting.executeScript({
      target: { tabId },
      files: [isolated],
    });
    await new Promise(r => setTimeout(r, 350));
    return true;
  } catch (e) {
    console.warn('[AGP:Worker] Content script injection fallback note:', e);
    return false;
  }
}

async function injectContentScriptsIntoOpenFacebookTabs(): Promise<void> {
  try {
    const fbTabs = await chrome.tabs.query({ url: ['*://*.facebook.com/*', '*://facebook.com/*'] });
    for (const tab of fbTabs) {
      if (tab.id) {
        await ensureTabHasContentScript(tab.id);
      }
    }
  } catch {}
}

// Lifecycle installation
chrome.runtime.onInstalled.addListener(async (details) => {
  console.log('[AGP:Background] Extension installed/updated:', details.reason);
  try {
    const settings = await getSettings();
    if (!settings) {
      await chrome.storage.local.set({ agp_settings: DEFAULT_SETTINGS });
    } else if (settings.queue && settings.queue.delayBetweenItemsSec > 3) {
      // Auto-tune to turbo instant mode (0s delay)
      settings.queue.delayBetweenItemsSec = 0;
      await updateSettings(settings);
    }
    await cleanStorageBloat();
    const templates = await getTemplates();
    if (!templates || templates.length === 0) {
      await chrome.storage.local.set({ agp_templates: DEFAULT_TEMPLATES });
    }
    // Re-inject content scripts into already-open Facebook tabs so Auto-Joiner & docks work without manual tab refresh
    injectContentScriptsIntoOpenFacebookTabs().catch(() => {});
    await logger.info('background', `AI Group Poster installed/updated (${details.reason})`);
  } catch (err) {
    console.error('Error during onInstalled initialization:', err);
  }
});

async function cleanStorageBloat(pruneCompletedHistory = false) {
  try {
    const qItems = await getQueue();
    let hasBloat = false;
    const cleanItems = qItems.map(item => {
      if (item.media && item.media.length > 0) {
        hasBloat = true;
        return { ...item, media: undefined };
      }
      return item;
    });
    if (hasBloat || (pruneCompletedHistory && qItems.length > 150)) {
      const targetItems = pruneCompletedHistory && qItems.length > 150
        ? cleanItems.filter(i => i.status === 'READY' || i.status === 'IN_PROGRESS' || i.status === 'PENDING')
        : cleanItems;
      await chrome.storage.local.set({ agp_queue: targetItems });
      console.log('[AGP:Background] Pruned media bloat from agp_queue.');
    }
  } catch (err) {
    console.warn('[AGP:Background] Clean storage bloat error:', err);
  }
}

/**
 * Sends a native Chrome notification if permitted and enabled.
 */
async function showNotification(title: string, message: string) {
  try {
    const settings = await getSettings();
    if (!settings.general.notificationsEnabled) return;

    if (chrome.notifications) {
      chrome.notifications.create(
        {
          type: 'basic',
          iconUrl: chrome.runtime.getURL('icons/icon48.png'),
          title,
          message,
          priority: 1,
        },
        () => {
          void chrome.runtime.lastError;
        }
      );
    }
  } catch (err) {
    console.warn('Could not show notification:', err);
  }
}

/**
 * Opens or updates tab for a given URL.
 */
async function openOrFocusTab(url: string): Promise<number | undefined> {
  try {
    const tabs = await chrome.tabs.query({ currentWindow: true });
    const existing = tabs.find(t => t.url && t.url.includes(url.replace(/https?:\/\//, '').split('?')[0]));

    if (existing && existing.id) {
      await chrome.tabs.update(existing.id, { active: true });
      return existing.id;
    }

    const activeTabs = await chrome.tabs.query({ active: true, currentWindow: true });
    const currentTab = activeTabs[0];

    if (currentTab && (currentTab.url === 'chrome://newtab/' || currentTab.url?.includes('facebook.com'))) {
      const updated = await chrome.tabs.update(currentTab.id!, { url, active: true });
      return updated?.id;
    } else {
      const created = await chrome.tabs.create({ url, active: true });
      return created.id;
    }
  } catch (err) {
    console.error('Failed to open/update tab for URL:', url, err);
    return undefined;
  }
}

/**
 * Pacing delay runner between queue items.
 */
async function runPacingDelay(delaySeconds: number): Promise<void> {
  let remaining = delaySeconds;
  while (remaining > 0) {
    const state = await getQueueState();
    if (!state.isRunning || state.isPaused) {
      break; // Cancel pacing if paused or stopped
    }
    await setQueueState({ ...state, pacingDelayRemaining: remaining });
    // Reset MV3 idle timer during pacing delays
    try { await chrome.runtime.getPlatformInfo(); } catch (_) {}
    await new Promise(r => setTimeout(r, 1000));
    remaining--;
  }

  const finalState = await getQueueState();
  await setQueueState({ ...finalState, pacingDelayRemaining: 0 });
}

// Track dedicated automation window and tab with local storage persistence across service worker lifecycles
let activePostingWindowId: number | null = null;
let activePostingTabId: number | null = null;
let cachedIsMobileBrowser: boolean | null = null;

/**
 * Detects mobile/Android browsers (Kiwi Browser, Lemur, Chrome Android) where
 * desktop multi-window popups (`chrome.windows.create({ type: 'popup' })`) are unsupported or unreliable.
 */
async function isMobileBrowser(): Promise<boolean> {
  if (cachedIsMobileBrowser !== null) return cachedIsMobileBrowser;
  try {
    if (typeof navigator !== 'undefined' && /android|mobile|kiwi/i.test(navigator.userAgent || '')) {
      cachedIsMobileBrowser = true;
      return true;
    }
    if (typeof chrome !== 'undefined' && chrome.runtime?.getPlatformInfo) {
      const info = await new Promise<chrome.runtime.PlatformInfo | null>((resolve) => {
        try {
          chrome.runtime.getPlatformInfo((p) => resolve(p || null));
        } catch {
          resolve(null);
        }
      });
      if (info?.os === 'android') {
        cachedIsMobileBrowser = true;
        return true;
      }
    }
  } catch {}
  cachedIsMobileBrowser = false;
  return false;
}

async function getActivePostingWindowId(): Promise<number | null> {
  if (activePostingWindowId) return activePostingWindowId;
  try {
    const data = await chrome.storage.local.get('agp_active_posting_window_id');
    if (data?.agp_active_posting_window_id) {
      activePostingWindowId = data.agp_active_posting_window_id;
    }
  } catch {}
  return activePostingWindowId;
}

async function setActivePostingWindowId(winId: number | null): Promise<void> {
  activePostingWindowId = winId;
  try {
    if (winId) {
      await chrome.storage.local.set({ agp_active_posting_window_id: winId });
    } else {
      await chrome.storage.local.remove('agp_active_posting_window_id');
    }
  } catch {}
}

async function getActivePostingTabId(): Promise<number | null> {
  if (activePostingTabId) return activePostingTabId;
  try {
    const data = await chrome.storage.local.get('agp_active_posting_tab_id');
    if (data?.agp_active_posting_tab_id) {
      activePostingTabId = data.agp_active_posting_tab_id;
    }
  } catch {}
  return activePostingTabId;
}

async function setActivePostingTabId(tabId: number | null): Promise<void> {
  activePostingTabId = tabId;
  try {
    if (tabId) {
      await chrome.storage.local.set({ agp_active_posting_tab_id: tabId });
    } else {
      await chrome.storage.local.remove('agp_active_posting_tab_id');
    }
  } catch {}
}

// Single-flight lock, navigation state & memory-saving window/tab recycling
let queueAdvancePromise: Promise<void> | null = null;
let queueAdvanceStartedAt = 0;
let tabNavigationCount = 0;
let forceTabRecycleNext = false;
let pendingTabPrevUrl = '';
const recyclingTabIds = new Set<number>();
const recyclingWindowIds = new Set<number>();

async function getWindowBounds(winId: number | null): Promise<{ width: number; height: number; top: number; left: number }> {
  const defaults = { width: 960, height: 720, top: 60, left: 60 };
  if (!winId || !chrome.windows?.get) return defaults;
  try {
    const win = await chrome.windows.get(winId);
    return {
      width: typeof win.width === 'number' && win.width >= 360 ? win.width : defaults.width,
      height: typeof win.height === 'number' && win.height >= 400 ? win.height : defaults.height,
      top: typeof win.top === 'number' ? win.top : defaults.top,
      left: typeof win.left === 'number' ? win.left : defaults.left,
    };
  } catch {
    return defaults;
  }
}

async function touchHeartbeat(tabId?: number): Promise<void> {
  try {
    const payload: Record<string, unknown> = { agp_last_heartbeat_at: Date.now() };
    if (tabId) {
      payload.agp_last_heartbeat_tab_id = tabId;
    }
    await chrome.storage.local.set(payload);
  } catch {}
}

async function getLastHeartbeatAt(): Promise<number> {
  try {
    const data = await chrome.storage.local.get('agp_last_heartbeat_at');
    return Number(data?.agp_last_heartbeat_at || 0);
  } catch {
    return 0;
  }
}

async function getTabNavCount(): Promise<number> {
  if (tabNavigationCount > 0) return tabNavigationCount;
  try {
    const data = await chrome.storage.local.get('agp_tab_nav_count');
    if (typeof data?.agp_tab_nav_count === 'number') {
      tabNavigationCount = data.agp_tab_nav_count;
    }
  } catch {}
  return tabNavigationCount;
}

async function setTabNavCount(count: number): Promise<void> {
  tabNavigationCount = count;
  try {
    await chrome.storage.local.set({ agp_tab_nav_count: count });
  } catch {}
}

/**
 * Orchestrates moving to the next item in the queue (single-flight serialized).
 */
async function executeNextQueueItem(): Promise<void> {
  if (queueAdvancePromise && Date.now() - queueAdvanceStartedAt < 25000) {
    return queueAdvancePromise;
  }
  queueAdvanceStartedAt = Date.now();
  queueAdvancePromise = executeNextQueueItemInternal().finally(() => {
    queueAdvancePromise = null;
    queueAdvanceStartedAt = 0;
  });
  return queueAdvancePromise;
}

async function executeNextQueueItemInternal(): Promise<void> {
  const currentState = await getQueueState();
  if (!currentState.isRunning || currentState.isPaused) {
    return;
  }

  const queue = await getQueue();
  const nextItem = findNextExecutableItem(queue);

  if (!nextItem) {
    // Queue completed! Cleanly close our dedicated automation window/tab
    const curWinId = await getActivePostingWindowId();
    const curTabId = await getActivePostingTabId();
    if (curWinId) {
      recyclingWindowIds.add(curWinId);
      if (curTabId) recyclingTabIds.add(curTabId);
      try {
        await chrome.windows.remove(curWinId);
      } catch {}
      setTimeout(() => {
        recyclingWindowIds.delete(curWinId);
        if (curTabId) recyclingTabIds.delete(curTabId);
      }, 3000);
      await setActivePostingWindowId(null);
      await setActivePostingTabId(null);
    } else if (curTabId) {
      recyclingTabIds.add(curTabId);
      try {
        await chrome.tabs.remove(curTabId);
      } catch {}
      setTimeout(() => recyclingTabIds.delete(curTabId), 3000);
      await setActivePostingTabId(null);
    }
    await setTabNavCount(0);

    const state = await getQueueState();
    await setQueueState({
      ...state,
      isRunning: false,
      isPaused: false,
      currentItemId: null,
      activeTabId: null,
      expectedGroupId: null,
      expectedGroupName: null,
      expectedGroupUrl: null,
      pacingDelayRemaining: 0,
    });
    await showNotification('Queue Completed', 'All eligible items in the posting queue have been processed.');
    await logger.success('queue', 'Queue session completed successfully');
    await dispatchWebhookEvent('QUEUE_COMPLETED', { totalProcessed: queue.length });
    return;
  }

  const [groups, posts] = await Promise.all([getGroups(), getPosts()]);
  let group = groups.find(
    g => g.id === nextItem.groupId ||
         (g.groupId && nextItem.groupId && g.groupId.toLowerCase() === nextItem.groupId.toLowerCase()) ||
         (g.url && nextItem.groupId && g.url.includes(nextItem.groupId))
  );

  let groupUrl = nextItem.groupUrl || group?.url || '';
  if (!groupUrl && nextItem.groupId) {
    if (!nextItem.groupId.startsWith('grp_') && !nextItem.groupId.startsWith('queue_')) {
      groupUrl = nextItem.groupId.startsWith('http')
        ? nextItem.groupId
        : `https://www.facebook.com/groups/${nextItem.groupId}/`;
    }
  }

  // If this item has an invalid internal dummy URL (e.g. /groups/grp_...), auto-skip it immediately!
  if (!groupUrl || groupUrl.includes('/groups/grp_') || !groupUrl.includes('facebook.com')) {
    console.warn(`[AGP:Worker] Stale/invalid group URL: "${groupUrl}" for item ${nextItem.id}. Skipping...`);
    await recordItemSkipped(nextItem.id);
    await executeNextQueueItemInternal();
    return;
  }

  const activeGroup: Group = group || {
    id: nextItem.groupId,
    name: nextItem.groupName || 'Facebook Group',
    url: groupUrl,
    groupId: nextItem.groupId,
    category: 'General',
    enabled: true,
    status: 'READY' as const,
    postCount: 0,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  activeGroup.url = groupUrl;

  let post = posts.find(p => p.id === nextItem.postId) || posts[0];
  if (!post) {
    post = {
      id: nextItem.postId || 'post_default',
      title: 'Facebook Group Listing',
      productName: 'Facebook Group Listing',
      caption: nextItem.caption || '',
      description: nextItem.caption || '',
      images: nextItem.media || [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
  }

  // Update item to IN_PROGRESS and refresh heartbeat
  await updateItemStatus(nextItem.id, 'IN_PROGRESS');
  await touchHeartbeat();

  let tabId: number | undefined;
  const mobileMode = await isMobileBrowser();
  const recycleThreshold = mobileMode ? 12 : 20;
  const navCount = await getTabNavCount();

  const existingWinId = mobileMode ? null : await getActivePostingWindowId();
  let isWindowAlive = false;
  let existingWinType: string | undefined;
  if (existingWinId && !mobileMode && chrome.windows?.get) {
    try {
      const existingWin = await chrome.windows.get(existingWinId, { populate: true });
      if (existingWin && existingWin.id) {
        isWindowAlive = true;
        existingWinType = existingWin.type;
      }
    } catch {
      isWindowAlive = false;
      await setActivePostingWindowId(null);
      await setActivePostingTabId(null);
    }
  }

  const existingTabId = await getActivePostingTabId();
  let oldTabToRecycle: number | null = null;
  let oldWinToRecycle: number | null = null;
  const shouldRecycleTab = forceTabRecycleNext || (existingTabId !== null && navCount >= recycleThreshold);
  forceTabRecycleNext = false;

  if (existingTabId && shouldRecycleTab) {
    oldTabToRecycle = existingTabId;
    console.log(`[AGP:Worker] Recycling automation tab #${existingTabId} after ${navCount} navigations to prevent memory bloat/OOM.`);
    await setActivePostingTabId(null);
    await setTabNavCount(0);
  }

  // Reuse existing automation tab ONLY inside our dedicated window (desktop) or active tab (mobile/Kiwi)
  if (existingTabId && !shouldRecycleTab && (mobileMode || isWindowAlive)) {
    try {
      const tabInfo = await chrome.tabs.get(existingTabId);
      const belongsToDedicatedWin = mobileMode || (isWindowAlive && existingWinId && tabInfo.windowId === existingWinId);
      if (tabInfo && tabInfo.id && !tabInfo.discarded && belongsToDedicatedWin) {
        // Persist expected item & activeTabId BEFORE triggering navigation so GET_ACTIVE_POST_FOR_TAB never races
        tabId = tabInfo.id;
        activePostingTabId = tabId;
        await setTabNavCount(navCount + 1);
        const preState = await getQueueState();
        await setQueueState({
          ...preState,
          isRunning: true,
          isPaused: false,
          currentItemId: nextItem.id,
          activeTabId: tabId,
          expectedGroupId: activeGroup.groupId || activeGroup.id,
          expectedGroupName: activeGroup.name,
          expectedGroupUrl: activeGroup.url,
          currentGroupMatch: true,
        });

        pendingTabPrevUrl = tabInfo.url || '';
        await chrome.tabs.update(tabId, { url: activeGroup.url, active: true });
        // Wait for tab navigation and redirects (e.g. www -> m.facebook.com) to settle before notifying content script
        await waitForTabReady(tabId, 12000);
        chrome.tabs.sendMessage(tabId, { type: 'AGP_NAVIGATE_TO_GROUP', url: activeGroup.url, itemId: nextItem.id }).catch(() => {});
        // Never steal focus away from user's main browser window on every group!
      } else {
        if (tabInfo?.id && tabInfo.discarded) {
          oldTabToRecycle = tabInfo.id;
        }
        await setActivePostingTabId(null);
      }
    } catch {
      await setActivePostingTabId(null);
    }
  }

  // On Desktop normal dedicated window (non-popup), we can add a fresh tab directly inside that same window.
  // NEVER call chrome.tabs.create on a `type: 'popup'` window (Chrome forbids multiple tabs in popup windows and leaks to main window!).
  const validWinId = mobileMode ? null : await getActivePostingWindowId();
  if (!tabId && !mobileMode && isWindowAlive && validWinId && existingWinType === 'normal') {
    try {
      const preState = await getQueueState();
      await setQueueState({
        ...preState,
        isRunning: true,
        isPaused: false,
        currentItemId: nextItem.id,
        expectedGroupId: activeGroup.groupId || activeGroup.id,
        expectedGroupName: activeGroup.name,
        expectedGroupUrl: activeGroup.url,
        currentGroupMatch: true,
      });

      const newTab = await chrome.tabs.create({
        windowId: validWinId,
        url: activeGroup.url,
        active: true,
      });
      if (newTab.windowId === validWinId && newTab.id) {
        tabId = newTab.id;
        await setActivePostingTabId(tabId);
        await setTabNavCount(1);
        await setQueueState({
          ...(await getQueueState()),
          activeTabId: tabId,
          currentItemId: nextItem.id,
        });
        pendingTabPrevUrl = '';
        await waitForTabReady(tabId, 12000);
      }
    } catch (tabErr) {
      console.warn('[AGP:Worker] Failed to create tab inside dedicated window:', tabErr);
    }
  }

  // Desktop only: create (or cleanly replace) dedicated separate automation window — NEVER leak into user's main browser!
  if (!tabId && !mobileMode && chrome.windows?.create) {
    const bounds = await getWindowBounds(existingWinId);
    const shouldFocusInitialWindow = !isWindowAlive;
    if (isWindowAlive && existingWinId) {
      oldWinToRecycle = existingWinId;
    }

    for (const winType of ['popup', 'normal'] as const) {
      try {
        const preState = await getQueueState();
        await setQueueState({
          ...preState,
          isRunning: true,
          isPaused: false,
          currentItemId: nextItem.id,
          expectedGroupId: activeGroup.groupId || activeGroup.id,
          expectedGroupName: activeGroup.name,
          expectedGroupUrl: activeGroup.url,
          currentGroupMatch: true,
        });

        const win = await chrome.windows.create({
          url: activeGroup.url,
          type: winType,
          width: bounds.width,
          height: bounds.height,
          top: bounds.top,
          left: bounds.left,
          focused: shouldFocusInitialWindow,
        });

        if (win?.id) {
          await setActivePostingWindowId(win.id);
        }
        if (win?.tabs && win.tabs.length > 0) {
          tabId = win.tabs[0].id;
        } else if (win?.id) {
          const winTabs = await chrome.tabs.query({ windowId: win.id });
          tabId = winTabs[0]?.id;
        }

        if (tabId) {
          await setActivePostingTabId(tabId);
          await setTabNavCount(1);
          await setQueueState({
            ...(await getQueueState()),
            activeTabId: tabId,
            currentItemId: nextItem.id,
          });
          pendingTabPrevUrl = '';
          await waitForTabReady(tabId, 12000);
          break;
        }
      } catch (winErr) {
        console.warn(`[AGP:Worker] Dedicated ${winType} window creation attempt failed:`, winErr);
      }
    }
  }

  // Mobile / Kiwi Browser ONLY (or environments where chrome.windows.create is unavailable): open dedicated active tab
  if (!tabId && (mobileMode || !chrome.windows?.create)) {
    try {
      // CRITICAL: Persist currentItemId & expectedGroup BEFORE creating tab so content script NEVER sees null or stale item
      const preState = await getQueueState();
      await setQueueState({
        ...preState,
        isRunning: true,
        isPaused: false,
        currentItemId: nextItem.id,
        expectedGroupId: activeGroup.groupId || activeGroup.id,
        expectedGroupName: activeGroup.name,
        expectedGroupUrl: activeGroup.url,
        currentGroupMatch: true,
      });

      const fallbackTab = await chrome.tabs.create({ url: activeGroup.url, active: true });
      tabId = fallbackTab.id;
      await setActivePostingTabId(tabId ?? null);
      await setTabNavCount(1);
      if (tabId) {
        await setQueueState({
          ...(await getQueueState()),
          activeTabId: tabId,
          currentItemId: nextItem.id,
        });
        pendingTabPrevUrl = '';
        await waitForTabReady(tabId, 12000);
      }
    } catch (tabFallbackErr) {
      console.error('[AGP:Worker] Failed to create group tab:', tabFallbackErr);
    }
  }

  // Close recycled old window/tab AFTER the new dedicated window & tab are live and registered
  const currentWinAfter = await getActivePostingWindowId();
  if (oldWinToRecycle && oldWinToRecycle !== currentWinAfter) {
    recyclingWindowIds.add(oldWinToRecycle);
    if (oldTabToRecycle) recyclingTabIds.add(oldTabToRecycle);
    chrome.windows.remove(oldWinToRecycle).catch(() => {}).finally(() => {
      setTimeout(() => {
        recyclingWindowIds.delete(oldWinToRecycle!);
        if (oldTabToRecycle) recyclingTabIds.delete(oldTabToRecycle!);
      }, 4000);
    });
  } else if (oldTabToRecycle && oldTabToRecycle !== tabId) {
    recyclingTabIds.add(oldTabToRecycle);
    chrome.tabs.remove(oldTabToRecycle).catch(() => {}).finally(() => {
      setTimeout(() => recyclingTabIds.delete(oldTabToRecycle!), 4000);
    });
  }

  const state = await getQueueState();
  await setQueueState({
    ...state,
    isRunning: true,
    isPaused: false,
    currentItemId: nextItem.id,
    activeTabId: tabId ?? null,
    expectedGroupId: activeGroup.groupId || activeGroup.id,
    expectedGroupName: activeGroup.name,
    expectedGroupUrl: activeGroup.url,
    currentGroupMatch: true,
  });
  await touchHeartbeat(tabId);

  logger.info('queue', `Opening group: ${activeGroup.name} (${activeGroup.url})`).catch(() => {});
  showNotification('Group Opened', `Review your prepared post for: ${activeGroup.name}`).catch(() => {});
  dispatchWebhookEvent('POST_READY', { groupId: activeGroup.id, postId: post.id, groupName: activeGroup.name }).catch(() => {});
}

/**
 * Checks if a given URL belongs to Facebook.
 */
function isFacebookUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.hostname.endsWith('facebook.com') || parsed.hostname === 'fb.com' || parsed.hostname.endsWith('.facebook.com');
  } catch {
    return false;
  }
}

/**
 * Deterministic Facebook Tab Resolution (Requirement 10):
 * 1. Active facebook.com tab in current window
 * 2. Another facebook.com tab in current window
 * 3. Another facebook.com tab in browser
 * 4. Otherwise NONE -> prompt user
 */
async function resolveDeterministicFacebookTab(): Promise<{ tab: chrome.tabs.Tab | null; resolution: 'ACTIVE_CURRENT_WIN' | 'OTHER_CURRENT_WIN' | 'ANY_WIN' | 'NONE' }> {
  try {
    // 1. Active tab in current window
    const activeCurrent = await chrome.tabs.query({ active: true, currentWindow: true });
    if (activeCurrent[0]?.url && isFacebookUrl(activeCurrent[0].url)) {
      return { tab: activeCurrent[0], resolution: 'ACTIVE_CURRENT_WIN' };
    }

    // 2. Another facebook tab in current window
    const currentWinTabs = await chrome.tabs.query({ currentWindow: true });
    const inCurrentWin = currentWinTabs.find(t => t.url && isFacebookUrl(t.url));
    if (inCurrentWin) {
      return { tab: inCurrentWin, resolution: 'OTHER_CURRENT_WIN' };
    }

    // 3. Another facebook tab across all windows
    const allTabs = await chrome.tabs.query({});
    const inAnyWin = allTabs.find(t => t.url && isFacebookUrl(t.url));
    if (inAnyWin) {
      return { tab: inAnyWin, resolution: 'ANY_WIN' };
    }

    return { tab: null, resolution: 'NONE' };
  } catch (err) {
    console.warn('[AGP:Worker] Tab resolution error:', err);
    return { tab: null, resolution: 'NONE' };
  }
}

// Track active Facebook sync window and tab
let activeDiscoveryWindowId: number | null = null;
let activeDiscoveryTabId: number | null = null;

/**
 * Waits until a tab settles on a loaded URL (resilient against www -> m.facebook.com redirects on Kiwi/mobile
 * and prevents exiting early on stale `status === 'complete'` from the previous page).
 */
async function waitForTabReady(tabId: number, timeoutMs = 15000): Promise<void> {
  const prevUrl = pendingTabPrevUrl;
  pendingTabPrevUrl = '';
  const startTime = Date.now();
  let sawLoading = false;
  let completedSeenAt = 0;

  while (Date.now() - startTime < timeoutMs) {
    try {
      const t = await chrome.tabs.get(tabId);
      const urlChanged = Boolean(prevUrl && t.url && t.url !== prevUrl);
      if (t.status === 'loading') {
        sawLoading = true;
        completedSeenAt = 0;
      } else if (t.status === 'complete') {
        // If we are reusing a tab, wait briefly for navigation to transition to loading or URL change before trusting 'complete'
        if (!prevUrl || sawLoading || urlChanged || Date.now() - startTime >= 1600) {
          if (!completedSeenAt) {
            completedSeenAt = Date.now();
          } else if (Date.now() - completedSeenAt >= 400) {
            return;
          }
        }
      }
    } catch {
      return;
    }
    await new Promise(r => setTimeout(r, 180));
  }
}

/**
 * Executes Group Discovery on Facebook for the logged-in user using the Content Script engine.
 * Opens a dedicated popup window (desktop) or dedicated active tab (mobile/Kiwi), executes sync, and cleans up.
 */
async function executeGroupDiscovery(): Promise<DiscoveryProgress> {
  const initialProgress: DiscoveryProgress = {
    state: 'DISCOVERING',
    foundCount: 0,
    importedCount: 0,
    duplicateCount: 0,
    errorCount: 0,
    outcome: 'PARTIAL',
    message: 'Opening Facebook sync tab...',
    lastDiscoveredAt: Date.now(),
  };
  await setDiscoveryProgress(initialProgress);

  let createdWindowId: number | null = null;
  let createdTabId: number | null = null;
  let tabId: number | null = null;

  try {
    const discoveryUrl = 'https://www.facebook.com/groups/joins/?nav_source=tab';
    const mobileMode = await isMobileBrowser();

    // Open in a dedicated small popup window on desktop, or a standard active tab on Kiwi/Android mobile
    if (!mobileMode) {
      try {
        if (chrome.windows && chrome.windows.create) {
          const win = await chrome.windows.create({
            url: discoveryUrl,
            type: 'popup',
            width: 520,
            height: 680,
            top: 80,
            left: 80,
            focused: false,
          });

          if (win && win.type === 'popup' && win.id) {
            createdWindowId = win.id;
            activeDiscoveryWindowId = createdWindowId;
          }

          if (win?.tabs && win.tabs.length > 0) {
            tabId = win.tabs[0].id ?? null;
          } else if (createdWindowId) {
            const tabs = await chrome.tabs.query({ windowId: createdWindowId });
            tabId = tabs[0]?.id ?? null;
          }
        }
      } catch (winErr) {
        console.warn('[AGP:Worker] Popup creation failed, falling back to tab (mobile/Kiwi):', winErr);
      }
    }

    // Mobile / Kiwi fallback: create an active standard tab directly
    if (!tabId) {
      const fallbackTab = await chrome.tabs.create({ url: discoveryUrl, active: true });
      tabId = fallbackTab.id ?? null;
      createdTabId = tabId;
      activeDiscoveryTabId = tabId;
    }

    if (!tabId) {
      throw new Error('Failed to resolve Facebook tab for group sync.');
    }

    console.log(`[AGP:Worker] Facebook sync target ready (Win #${createdWindowId}, Tab #${tabId}, Mobile: ${mobileMode})`);

    // 2. Wait for initial load and any mobile www -> m.facebook.com redirect to complete
    await waitForTabReady(tabId, 16000);
    await new Promise(r => setTimeout(r, 450));

    // Wait for content script readiness & inject dynamically (manifest-aware path) if needed
    let scriptReady = false;
    for (let attempt = 0; attempt < 8; attempt++) {
      scriptReady = await ensureTabHasContentScript(tabId);
      if (scriptReady) break;
      await new Promise(r => setTimeout(r, 400));
    }

    await setDiscoveryProgress({
      state: 'DISCOVERING',
      foundCount: 0,
      importedCount: 0,
      duplicateCount: 0,
      errorCount: 0,
      outcome: 'PARTIAL',
      message: 'Scanning Facebook joined groups...',
      lastDiscoveredAt: Date.now(),
    });

    // Event-driven async discovery (prevents MV3 60s sendMessage port timeout on large group lists!)
    const runAsyncDiscovery = () =>
      new Promise<any>(resolve => {
        let settled = false;
        let timeoutTimer: ReturnType<typeof setTimeout> | null = null;
        let pollTimer: ReturnType<typeof setInterval> | null = null;

        const finish = (res: any) => {
          if (settled) return;
          settled = true;
          if (timeoutTimer) clearTimeout(timeoutTimer);
          if (pollTimer) clearInterval(pollTimer);
          try {
            chrome.runtime.onMessage.removeListener(onDiscoveryMessage);
          } catch {}
          try {
            chrome.tabs.onRemoved.removeListener(onTabRemoved);
          } catch {}
          resolve(res);
        };

        const onDiscoveryMessage = (msg: any, msgSender: chrome.runtime.MessageSender) => {
          if (msg?.type === 'GROUP_DISCOVERY_FINISHED' && (!msgSender.tab || msgSender.tab.id === tabId)) {
            if (msg.payload) {
              finish({ success: true, payload: msg.payload });
            } else {
              finish({ success: false, error: msg.error || 'Discovery finished without payload' });
            }
          }
        };

        const onTabRemoved = (removedTabId: number) => {
          if (removedTabId === tabId) {
            finish({ success: false, tabClosedEarly: true, error: 'Sync window was closed before scan completed' });
          }
        };

        chrome.runtime.onMessage.addListener(onDiscoveryMessage);
        chrome.tabs.onRemoved.addListener(onTabRemoved);

        // Hard 180s ceiling so background never hangs forever
        timeoutTimer = setTimeout(() => {
          finish({ success: false, timedOut: true, error: 'Discovery scan timed out after 3 minutes' });
        }, 180000);

        // Keepalive ping to content tab every 6s while scanning
        pollTimer = setInterval(() => {
          chrome.tabs.sendMessage(tabId!, { type: 'GET_DEBUG_METRICS' }, () => {
            void chrome.runtime.lastError;
          });
        }, 6000);

        // Trigger async scan
        chrome.tabs.sendMessage(tabId!, { type: 'START_GROUP_DISCOVERY', asyncMode: true }, async ack => {
          if (chrome.runtime.lastError || !ack?.success) {
            // Re-inject & retry once synchronously in case page was still initializing
            await ensureTabHasContentScript(tabId!);
            chrome.tabs.sendMessage(tabId!, { type: 'START_GROUP_DISCOVERY', asyncMode: true }, ack2 => {
              if (chrome.runtime.lastError || !ack2?.success) {
                finish({
                  success: false,
                  error: chrome.runtime.lastError?.message || ack2?.error || 'Could not start discovery on Facebook tab',
                });
              }
            });
          }
        });
      });

    let csResponse = await runAsyncDiscovery();

    // 6. Clean up popup window or temporary mobile sync tab cleanly when finished
    if (createdWindowId) {
      try {
        await chrome.windows.remove(createdWindowId);
      } catch (closeErr) {
        console.warn('[AGP:Worker] Popup window auto-close note:', closeErr);
      }
      activeDiscoveryWindowId = null;
    } else if (createdTabId) {
      try {
        await chrome.tabs.remove(createdTabId);
      } catch (closeErr) {
        console.warn('[AGP:Worker] Sync tab auto-close note:', closeErr);
      }
      activeDiscoveryTabId = null;
    }

    // If user closed early or timed out AFTER incremental batches already saved groups, surface saved groups gracefully!
    if (!csResponse?.success) {
      const savedSoFar = await getGroups();
      if ((csResponse?.tabClosedEarly || csResponse?.timedOut) && savedSoFar.length > 0) {
        csResponse = {
          success: true,
          payload: {
            groups: [],
            totalFoundOnPage: savedSoFar.length,
            isPartial: true,
            outcome: 'PARTIAL',
            completionReason: csResponse.tabClosedEarly ? 'USER_CANCELLED' : 'STAGNANT_TIMEOUT',
          },
        };
      }
    }

    if (csResponse?.success && csResponse.payload) {
      const payload = csResponse.payload;
      const discoveredGroups = payload.groups || [];
      const userProfile = payload.profile;
      const accountContext = userProfile?.userId || userProfile?.name || undefined;

      // Check account context switch
      const existingAcc = await getFacebookAccount();
      const newName = (userProfile?.name || existingAcc?.name || '').trim();
      if (existingAcc?.name && userProfile?.name && existingAcc.name.trim().toLowerCase() !== userProfile.name.trim().toLowerCase()) {
        console.log(`[AGP:Worker] Account changed from "${existingAcc.name}" to "${userProfile.name}". Isolated storage.`);
      }

      const mergeResult = await mergeDiscoveredGroups(discoveredGroups, {
        syncMode: 'merge',
        accountContext,
      });

      // Save account info
      const updatedAcc = {
        isLoggedIn: Boolean(userProfile?.isLoggedIn || userProfile?.name),
        name: newName || 'Facebook User',
        profileUrl: userProfile?.profileUrl || existingAcc?.profileUrl || 'https://www.facebook.com',
        avatarUrl: userProfile?.avatarUrl || existingAcc?.avatarUrl || '',
        userId: userProfile?.userId || existingAcc?.userId || '',
        totalGroupsCount: mergeResult.totalStored,
        lastSyncedAt: Date.now(),
      };
      await setFacebookAccount(updatedAcc);

      const outcome = payload.outcome || (payload.isPartial ? 'PARTIAL' : 'COMPLETE');
      const completionReason = payload.completionReason || (outcome === 'COMPLETE' ? 'TARGET_REACHED' : 'STAGNANT_TIMEOUT');

      let statusMessage = '';
      if (outcome === 'COMPLETE') {
        statusMessage = `${mergeResult.totalStored} verified groups found — scan complete.`;
      } else {
        statusMessage = `${mergeResult.totalStored} verified groups found — Facebook did not expose the complete list.`;
      }

      const finalProgress: DiscoveryProgress = {
        state: outcome === 'COMPLETE' ? 'DISCOVERY_COMPLETE' : 'DISCOVERY_PARTIAL',
        foundCount: payload.totalFoundOnPage || mergeResult.totalStored,
        importedCount: mergeResult.imported,
        duplicateCount: mergeResult.duplicates,
        errorCount: 0,
        outcome,
        completionReason,
        targetCount: payload.debugMetrics?.targetCount ?? null,
        targetCountStatus: payload.debugMetrics?.targetCountStatus ?? 'UNAVAILABLE',
        debugMetrics: payload.debugMetrics,
        message: statusMessage,
        lastDiscoveredAt: Date.now(),
      };

      await setDiscoveryProgress(finalProgress);

      if (outcome === 'COMPLETE') {
        await showNotification('Facebook Groups Synced', statusMessage);
        await logger.success('dashboard', statusMessage);
      } else {
        await showNotification('Facebook Groups Synced (Partial)', statusMessage);
        await logger.info('dashboard', statusMessage);
      }

      return finalProgress;
    }

    // Fallback if content script returned error
    const errMessage = csResponse?.error || 'Facebook group discovery failed.';
    const failProgress: DiscoveryProgress = {
      state: 'DISCOVERY_FAILED',
      foundCount: 0,
      importedCount: 0,
      duplicateCount: 0,
      errorCount: 1,
      outcome: 'FAILED',
      completionReason: 'NO_JOINED_GROUP_INTERFACE',
      message: errMessage,
      lastDiscoveredAt: Date.now(),
    };
    await setDiscoveryProgress(failProgress);
    return failProgress;
  } catch (err: unknown) {
    if (createdWindowId) {
      try {
        await chrome.windows.remove(createdWindowId);
      } catch {}
      activeDiscoveryWindowId = null;
    } else if (createdTabId) {
      try {
        await chrome.tabs.remove(createdTabId);
      } catch {}
      activeDiscoveryTabId = null;
    }

    const msg = err instanceof Error ? err.message : String(err);
    const failProgress: DiscoveryProgress = {
      state: 'DISCOVERY_FAILED',
      foundCount: 0,
      importedCount: 0,
      duplicateCount: 0,
      errorCount: 1,
      outcome: 'FAILED',
      completionReason: 'NO_JOINED_GROUP_INTERFACE',
      message: `Discovery error: ${msg}`,
      lastDiscoveredAt: Date.now(),
    };
    await setDiscoveryProgress(failProgress);
    return failProgress;
  }
}

// Runtime message listener
chrome.runtime.onMessage.addListener((message: RuntimeMessage, sender, sendResponse) => {
  (async () => {
    try {
      switch (message.type) {
        case 'START_GROUP_DISCOVERY': {
          const progress = await executeGroupDiscovery();
          sendResponse({ success: true, progress });
          break;
        }

        case 'CANCEL_GROUP_DISCOVERY': {
          if (activeDiscoveryWindowId) {
            try {
              await chrome.windows.remove(activeDiscoveryWindowId);
            } catch {}
            activeDiscoveryWindowId = null;
          }
          if (activeDiscoveryTabId) {
            try {
              await chrome.tabs.remove(activeDiscoveryTabId);
            } catch {}
            activeDiscoveryTabId = null;
          }
          await setDiscoveryProgress({
            state: 'DISCOVERY_PARTIAL',
            foundCount: 0,
            importedCount: 0,
            duplicateCount: 0,
            errorCount: 0,
            outcome: 'CANCELLED',
            completionReason: 'USER_CANCELLED',
            message: 'Discovery cancelled by user.',
            lastDiscoveredAt: Date.now(),
          });
          sendResponse({ success: true });
          break;
        }

        case 'GET_DISCOVERY_STATUS': {
          const progress = await getDiscoveryProgress();
          sendResponse({ success: true, progress });
          break;
        }

        case 'ENSURE_FB_CONTENT_SCRIPT': {
          const p = message.payload as { tabId?: number } | undefined;
          let targetTabId = p?.tabId;
          if (!targetTabId) {
            const [active] = await chrome.tabs.query({ active: true, currentWindow: true });
            if (active?.id && active.url?.includes('facebook.com')) {
              targetTabId = active.id;
            }
          }
          if (targetTabId) {
            const injected = await ensureTabHasContentScript(targetTabId);
            if (injected) {
              chrome.tabs.sendMessage(targetTabId, { type: 'AGP_ENSURE_SEARCH_DOCK' }, () => {
                void chrome.runtime.lastError;
              });
            }
            sendResponse({ success: injected });
          } else {
            sendResponse({ success: false, error: 'No Facebook tab found' });
          }
          break;
        }

        case 'GROUP_BATCH_DISCOVERED': {
          const p = message.payload as any;
          if (p && p.liveGroups && Array.isArray(p.liveGroups)) {
            if (p.profile && p.profile.isLoggedIn && p.profile.name) {
              const existingAcc = await getFacebookAccount();
              if (!existingAcc || !existingAcc.name || existingAcc.name === 'Facebook User') {
                await setFacebookAccount({
                  isLoggedIn: true,
                  name: p.profile.name,
                  profileUrl: p.profile.profileUrl || 'https://www.facebook.com',
                  avatarUrl: p.profile.avatarUrl || '',
                  userId: p.profile.userId || '',
                  totalGroupsCount: p.verifiedCount || p.liveGroups.length,
                  lastSyncedAt: Date.now(),
                });
              }
            }
            try {
              await mergeDiscoveredGroups(p.liveGroups, {
                syncMode: 'merge',
                accountContext: p.accountContext,
              });
            } catch (mergeErr) {
              console.warn('[AGP:Worker] Live batch merge warning:', mergeErr);
            }
            await setDiscoveryProgress({
              state: 'DISCOVERING',
              foundCount: p.verifiedCount || p.liveGroups.length,
              importedCount: p.verifiedCount || p.liveGroups.length,
              duplicateCount: p.duplicatesRemoved || 0,
              errorCount: 0,
              outcome: 'PARTIAL',
              debugMetrics: p.debugMetrics,
              message: `Scanning Facebook Groups... ${p.verifiedCount || p.liveGroups.length} verified groups discovered`,
              lastDiscoveredAt: Date.now(),
            });
          }
          sendResponse({ success: true });
          break;
        }

        case 'GROUP_DISCOVERY_PROGRESS': {
          const p = message.payload as any;
          if (p && typeof p.foundCount === 'number') {
            await setDiscoveryProgress({
              state: 'DISCOVERING',
              foundCount: p.foundCount,
              importedCount: p.foundCount,
              duplicateCount: 0,
              errorCount: 0,
              outcome: 'PARTIAL',
              debugMetrics: p.debugMetrics,
              message: p.status || `Scanning Facebook Groups... ${p.foundCount} verified groups discovered`,
              lastDiscoveredAt: Date.now(),
            });
          }
          sendResponse({ success: true });
          break;
        }

        case 'GET_QUEUE_STATE': {
          const [queue, state] = await Promise.all([getQueue(), getQueueState()]);
          const stats = calculateQueueStats(queue);
          sendResponse({ success: true, queue, state, stats });
          break;
        }

        case 'DETECT_FB_SESSION': {
          const tabs = await chrome.tabs.query({});
          const fbTab = tabs.find(t => t.url && t.url.includes('facebook.com'));
          if (fbTab && fbTab.id) {
            const queryTab = async () => {
              chrome.tabs.sendMessage(fbTab.id!, { type: 'GET_FACEBOOK_USER_INFO' }, async res => {
                const storedGroups = await getGroups();
                if (chrome.runtime.lastError || !res) {
                  if (chrome.scripting && fbTab.id) {
                    try {
                      await chrome.scripting.executeScript({
                        target: { tabId: fbTab.id },
                        files: ['facebook-content.js'],
                      });
                      setTimeout(() => {
                        chrome.tabs.sendMessage(fbTab.id!, { type: 'GET_FACEBOOK_USER_INFO' }, async r2 => {
                          if (r2 && r2.profile && r2.profile.isLoggedIn) {
                            const acc = {
                              isLoggedIn: true,
                              name: r2.profile.name,
                              profileUrl: r2.profile.profileUrl,
                              avatarUrl: r2.profile.avatarUrl,
                              userId: r2.profile.userId,
                              totalGroupsCount: storedGroups.length,
                              lastSyncedAt: Date.now(),
                            };
                            await setFacebookAccount(acc);
                            sendResponse({ success: true, account: acc });
                          } else {
                            const saved = await getFacebookAccount();
                            sendResponse({ success: true, account: saved });
                          }
                        });
                      }, 400);
                      return;
                    } catch {
                      // Script injection fallback
                    }
                  }
                  const saved = await getFacebookAccount();
                  sendResponse({ success: true, account: saved });
                  return;
                }

                if (res && res.profile && res.profile.isLoggedIn) {
                  const acc = {
                    isLoggedIn: true,
                    name: res.profile.name,
                    profileUrl: res.profile.profileUrl,
                    avatarUrl: res.profile.avatarUrl,
                    userId: res.profile.userId,
                    totalGroupsCount: storedGroups.length,
                    lastSyncedAt: Date.now(),
                  };
                  await setFacebookAccount(acc);
                  sendResponse({ success: true, account: acc });
                } else {
                  const saved = await getFacebookAccount();
                  sendResponse({ success: true, account: saved });
                }
              });
            };
            await queryTab();
            return true;
          } else {
            const saved = await getFacebookAccount();
            sendResponse({ success: true, account: saved });
          }
          break;
        }

        case 'FB_USER_PROFILE_DETECTED': {
          const p = message.payload as any;
          if (p && p.name) {
            const current = await getFacebookAccount();
            await setFacebookAccount({
              isLoggedIn: true,
              name: p.name,
              profileUrl: p.profileUrl,
              avatarUrl: p.avatarUrl,
              userId: p.userId,
              totalGroupsCount: current?.totalGroupsCount || 0,
              lastSyncedAt: Date.now(),
            });
          }
          sendResponse({ success: true });
          break;
        }

        case 'START_QUEUE': {
          const [state, queue] = await Promise.all([getQueueState(), getQueue()]);
          if (state.currentItemId) {
            const cur = queue.find(q => q.id === state.currentItemId);
            if (cur && (cur.status === 'IN_PROGRESS' || cur.status === 'WAITING_FOR_USER')) {
              await updateItemStatus(cur.id, 'READY');
            }
          }
          await setQueueState({
            ...state,
            isRunning: true,
            isPaused: false,
            currentItemId: null,
            sessionStartedAt: Date.now(),
          });
          await touchHeartbeat();
          await logger.info('queue', 'Queue execution started');
          await dispatchWebhookEvent('QUEUE_STARTED', {});
          sendResponse({ success: true });
          executeNextQueueItem().catch(err => console.warn('[AGP:Worker] Start queue error:', err));
          break;
        }

        case 'PAUSE_QUEUE': {
          const state = await getQueueState();
          await setQueueState({ ...state, isPaused: true });
          await logger.info('queue', 'Queue execution paused');
          await showNotification('Queue Paused', 'Posting queue has been paused by user.');
          sendResponse({ success: true });
          break;
        }

        case 'RESUME_QUEUE': {
          const [state, queue] = await Promise.all([getQueueState(), getQueue()]);
          // If an active item was left in IN_PROGRESS/WAITING_FOR_USER with no active tab, return it to READY so it resumes cleanly
          if (state.currentItemId) {
            const stuckItem = queue.find(q => q.id === state.currentItemId);
            if (stuckItem && (stuckItem.status === 'IN_PROGRESS' || stuckItem.status === 'WAITING_FOR_USER')) {
              let hasLiveTab = false;
              if (state.activeTabId) {
                try {
                  const tab = await chrome.tabs.get(state.activeTabId);
                  hasLiveTab = Boolean(tab && !tab.discarded);
                } catch {
                  hasLiveTab = false;
                }
              }
              if (!hasLiveTab) {
                await updateItemStatus(stuckItem.id, 'READY');
              }
            }
          }
          await setQueueState({ ...state, isPaused: false, isRunning: true });
          await touchHeartbeat();
          await logger.info('queue', 'Queue execution resumed');
          sendResponse({ success: true });
          executeNextQueueItem().catch(err => console.warn('[AGP:Worker] Resume error:', err));
          break;
        }

        case 'CREATE_AND_START_QUEUE': {
          const p = message.payload as {
            groupIds: string[];
            postId: string;
            delaySec?: number;
            groups?: Group[];
            post?: Post;
          };
          if (p && Array.isArray(p.groupIds) && p.postId) {
            await cleanStorageBloat(true);
            const curSettings = await getSettings();
            const delay = typeof p.delaySec === 'number' && p.delaySec >= 0 ? p.delaySec : 0;
            await updateSettings({
              queue: { ...curSettings.queue, delayBetweenItemsSec: delay },
            });

            // Ensure previous window/tab is cleaned up cleanly without firing windows.onRemoved/tabs.onRemoved recovery
            const prevWin = await getActivePostingWindowId();
            if (prevWin) {
              recyclingWindowIds.add(prevWin);
              try {
                await chrome.windows.remove(prevWin);
              } catch {}
              setTimeout(() => recyclingWindowIds.delete(prevWin), 3000);
            }
            const prevTab = await getActivePostingTabId();
            if (prevTab) {
              recyclingTabIds.add(prevTab);
              try {
                await chrome.tabs.remove(prevTab);
              } catch {}
              setTimeout(() => recyclingTabIds.delete(prevTab), 2000);
            }
            await setActivePostingWindowId(null);
            await setActivePostingTabId(null);
            await setTabNavCount(0);

            // Persist groups and post if passed directly
            if (p.groups && p.groups.length > 0) {
              try {
                const curGroups = await getGroups();
                const existingMap = new Map(curGroups.map(g => [g.groupId ? g.groupId.toLowerCase() : g.id.toLowerCase(), g]));
                for (const g of p.groups) {
                  const key = g.groupId ? g.groupId.toLowerCase() : g.id.toLowerCase();
                  if (!existingMap.has(key)) {
                    curGroups.push(g);
                    existingMap.set(key, g);
                  }
                }
                await setGroups(curGroups);
              } catch (gErr) {
                console.warn('[AGP:Worker] Error syncing groups in CREATE_AND_START_QUEUE:', gErr);
              }
            }
            if (p.post) {
              try {
                const curPosts = await getPosts();
                const updatedPosts = [p.post, ...curPosts.filter(x => x.id !== p.post!.id)];
                if (updatedPosts.length > 15) updatedPosts.length = 15;
                await setPosts(updatedPosts);
              } catch (pErr) {
                console.warn('[AGP:Worker] Error syncing post in CREATE_AND_START_QUEUE:', pErr);
              }
            }

            await createQueueItems(p.groupIds, p.postId, 'READY', p.groups, p.post);
            const state = await getQueueState();
            await setQueueState({
              ...state,
              isRunning: true,
              isPaused: false,
              currentItemId: null,
              activeTabId: null,
              sessionStartedAt: Date.now(),
            });
            await touchHeartbeat();
            await logger.info('queue', `Sequential posting queue created for ${p.groupIds.length} groups`);
            await dispatchWebhookEvent('QUEUE_STARTED', { count: p.groupIds.length });

            // CRITICAL: Respond immediately so client message port does NOT time out!
            sendResponse({ success: true, count: p.groupIds.length });

            // Launch execution asynchronously
            executeNextQueueItem().catch(execErr => {
              console.error('[AGP:Worker] Error executing first queue item:', execErr);
            });
          } else {
            sendResponse({ success: false, error: 'Invalid payload for CREATE_AND_START_QUEUE' });
          }
          break;
        }

        case 'STOP_QUEUE': {
          const prevWin = await getActivePostingWindowId();
          const prevTab = await getActivePostingTabId();
          if (prevWin) {
            recyclingWindowIds.add(prevWin);
            if (prevTab) recyclingTabIds.add(prevTab);
            try {
              await chrome.windows.remove(prevWin);
            } catch {}
            setTimeout(() => {
              recyclingWindowIds.delete(prevWin);
              if (prevTab) recyclingTabIds.delete(prevTab);
            }, 3000);
            await setActivePostingWindowId(null);
            await setActivePostingTabId(null);
          } else if (prevTab) {
            recyclingTabIds.add(prevTab);
            try {
              await chrome.tabs.remove(prevTab);
            } catch {}
            setTimeout(() => recyclingTabIds.delete(prevTab), 3000);
            await setActivePostingTabId(null);
          }
          await setTabNavCount(0);

          const state = await getQueueState();
          await setQueueState({
            ...state,
            isRunning: false,
            isPaused: false,
            currentItemId: null,
            activeTabId: null,
            expectedGroupId: null,
            expectedGroupName: null,
            expectedGroupUrl: null,
            pacingDelayRemaining: 0,
          });
          await logger.info('queue', 'Queue execution stopped by user');
          sendResponse({ success: true });
          break;
        }

        case 'MARK_AS_POSTED': {
          const [state, queue] = await Promise.all([getQueueState(), getQueue()]);
          const p = message.payload as { itemId?: string; additionalItemIds?: string[] } | undefined;
          const currentId = p?.itemId || state.currentItemId;
          if (!currentId) {
            sendResponse({ success: false, error: 'No active item to mark as posted' });
            return;
          }

          // Idempotency guard: prevent duplicate retries from launching concurrent navigations!
          const targetItem = queue.find(q => q.id === currentId);
          if (!targetItem || targetItem.status === 'POSTED' || targetItem.status === 'SKIPPED') {
            sendResponse({ success: true, alreadyHandled: true });
            return;
          }

          const additionalItemIds = Array.isArray(p?.additionalItemIds) ? p!.additionalItemIds : [];
          const allPostedIds = [currentId, ...additionalItemIds.filter(id => id && id !== currentId)];
          await recordItemsPostedBatch(allPostedIds);
          await touchHeartbeat();

          if (additionalItemIds.length > 0) {
            console.log(`[AGP:Worker] Multi-group cross-post: batch-marked ${additionalItemIds.length} extra groups as POSTED.`);
          }

          showNotification('Post Completed', 'Group marked as posted.').catch(() => {});
          dispatchWebhookEvent('POST_MARKED_POSTED', { itemId: currentId, additionalCount: additionalItemIds.length }).catch(() => {});

          const freshState = await getQueueState();
          await setQueueState({ ...freshState, currentItemId: null });

          // CRITICAL: Acknowledge immediately BEFORE pacing delay or tab navigation so content script NEVER triggers retry storm!
          sendResponse({ success: true });

          const settings = await getSettings();
          if (!freshState.isPaused && freshState.isRunning) {
            (async () => {
              try {
                if (settings.queue.delayBetweenItemsSec > 0) {
                  await runPacingDelay(settings.queue.delayBetweenItemsSec);
                }
                const afterDelayState = await getQueueState();
                if (afterDelayState.isRunning && !afterDelayState.isPaused) {
                  await executeNextQueueItem();
                }
              } catch (advErr) {
                console.error('[AGP:Worker] Error advancing after MARK_AS_POSTED:', advErr);
              }
            })();
          }
          break;
        }

        case 'SKIP_CURRENT_ITEM': {
          const [state, queue] = await Promise.all([getQueueState(), getQueue()]);
          const p = message.payload as { itemId?: string; reason?: string } | undefined;
          const currentId = p?.itemId || state.currentItemId;
          if (!currentId) {
            sendResponse({ success: false, error: 'No active item to skip' });
            return;
          }

          // Idempotency guard: ignore duplicate retries if item already handled
          const targetItem = queue.find(q => q.id === currentId);
          if (!targetItem || targetItem.status === 'POSTED' || targetItem.status === 'SKIPPED') {
            sendResponse({ success: true, alreadyHandled: true });
            return;
          }

          const reason = p?.reason || 'Auto-skipped (posting unavailable or wrong group)';
          await recordItemSkipped(currentId, reason);
          await touchHeartbeat();
          dispatchWebhookEvent('POST_SKIPPED', { itemId: currentId, reason }).catch(() => {});

          const freshState = await getQueueState();
          await setQueueState({ ...freshState, currentItemId: null });

          // Acknowledge immediately BEFORE navigating to next group!
          sendResponse({ success: true });

          if (!freshState.isPaused && freshState.isRunning) {
            executeNextQueueItem().catch(advErr => {
              console.error('[AGP:Worker] Error advancing after SKIP_CURRENT_ITEM:', advErr);
            });
          }
          break;
        }

        case 'RETRY_CURRENT_ITEM': {
          const p = message.payload as { itemId?: string } | undefined;
          const state = await getQueueState();
          const targetId = p?.itemId || state.currentItemId;
          if (!targetId) {
            sendResponse({ success: false, error: 'No item specified to retry' });
            return;
          }
          try {
            await updateItemStatus(targetId, 'READY');
            await setQueueState({ ...state, isRunning: true, isPaused: false, currentItemId: null });
            sendResponse({ success: true });
            executeNextQueueItem().catch(err => console.warn('[AGP:Worker] Retry advance error:', err));
          } catch (retryErr: unknown) {
            sendResponse({ success: false, error: retryErr instanceof Error ? retryErr.message : String(retryErr) });
          }
          break;
        }

        case 'UPDATE_QUEUE_ITEM_CAPTION': {
          const p = message.payload as { itemId?: string; caption?: string } | undefined;
          if (p?.itemId && p.caption !== undefined) {
            const queue = await getQueue();
            const updated = queue.map(item => item.id === p.itemId ? { ...item, caption: p.caption } : item);
            await setQueue(updated);
          }
          sendResponse({ success: true });
          break;
        }

        case 'FB_PAGE_DETECTED': {
          await touchHeartbeat(sender.tab?.id);
          const state = await getQueueState();
          if (state.currentItemId) {
            try {
              const queue = await getQueue();
              const cur = queue.find(q => q.id === state.currentItemId);
              if (cur && (cur.status === 'READY' || cur.status === 'PENDING' || cur.status === 'WAITING_FOR_USER')) {
                await updateItemStatus(state.currentItemId, 'IN_PROGRESS');
              }
            } catch (err) {
              // Ignore
            }
          }
          sendResponse({ success: true });
          break;
        }

        case 'GET_ACTIVE_POST_FOR_TAB': {
          // STRICT TAB ISOLATION:
          // Check if sender tab is inside our dedicated posting automation window or matches active mobile posting session.
          const activeWinId = await getActivePostingWindowId();
          const activeTId = await getActivePostingTabId();
          const curQueueState = await getQueueState();
          const senderUrl = sender.tab?.url || (message.payload as { url?: string })?.url || '';
          const mobileMode = await isMobileBrowser();

          const expectedSlug = (curQueueState.expectedGroupId || '').replace(/^grp_/, '').toLowerCase();
          const urlMatchesActiveRun = Boolean(
            mobileMode &&
            curQueueState.isRunning &&
            !curQueueState.isPaused &&
            expectedSlug &&
            senderUrl.toLowerCase().includes(expectedSlug)
          );

          const isAutomationTab = Boolean(
            sender.tab && (
              sender.tab.id === activeTId ||
              (activeWinId && sender.tab.windowId === activeWinId) ||
              sender.tab.id === curQueueState.activeTabId ||
              urlMatchesActiveRun
            )
          );

          if (!isAutomationTab) {
            // User opened Facebook on their own in another window/tab. Do NOT touch it!
            sendResponse({ success: true, payload: null, isUserTab: true });
            return;
          }

          await touchHeartbeat(sender.tab?.id);

          const [queue, state, groups, posts, templates] = await Promise.all([
            getQueue(),
            getQueueState(),
            getGroups(),
            getPosts(),
            getTemplates(),
          ]);

          let activeItem = state.currentItemId
            ? queue.find(q => q.id === state.currentItemId) || null
            : null;

          // Never return an already-POSTED or SKIPPED item
          if (activeItem && (activeItem.status === 'POSTED' || activeItem.status === 'SKIPPED')) {
            activeItem = null;
          }

          if (!activeItem && senderUrl) {
            const matchedGroup = groups.find(g => (g.groupId && senderUrl.includes(g.groupId)) || (g.url && senderUrl.includes(g.url)));
            if (matchedGroup) {
              activeItem = queue.find(q => q.groupId === matchedGroup.id && (q.status === 'READY' || q.status === 'IN_PROGRESS' || q.status === 'WAITING_FOR_USER')) || null;
            }
          }

          if (!activeItem && state.isRunning && !state.isPaused) {
            activeItem = queue.find(q => q.status === 'IN_PROGRESS' || q.status === 'WAITING_FOR_USER') || findNextExecutableItem(queue);
          }

          if (!activeItem) {
            sendResponse({ success: true, payload: null });
            return;
          }

          const group = groups.find(g => g.id === activeItem!.groupId) || null;
          const post = posts.find(p => p.id === activeItem!.postId) || posts[0] || null;

          let cleanCaption = '';
          if (activeItem.caption) {
            cleanCaption = resolveSpintax(activeItem.caption);
          } else if (post?.caption) {
            cleanCaption = resolveSpintax(post.caption);
          } else if (post?.description) {
            cleanCaption = resolveSpintax(post.description);
          } else if (post) {
            const template = post.templateId ? templates.find(t => t.id === post.templateId) : undefined;
            cleanCaption = resolveSpintax(formatPostWithTemplate(post, template?.content));
          }
          cleanCaption = deduplicateRepeatedCaption(cleanCaption);

          // Robust Group Match Verification
          let isGroupMatch = true;
          if (group && senderUrl) {
            const isOurTab = Boolean(
              sender.tab && (
                sender.tab.id === curQueueState.activeTabId ||
                sender.tab.id === activeTId ||
                (activeWinId && sender.tab.windowId === activeWinId)
              )
            );
            if (isOurTab) {
              isGroupMatch = true;
            } else {
              const rawId = (group.groupId || '').replace(/^grp_/, '').toLowerCase().trim();
              const cleanExpectedUrl = (group.url || '').toLowerCase().replace(/^https?:\/\/(www\.|m\.|web\.)?/, '').replace(/\/$/, '');
              const cleanSenderUrl = senderUrl.toLowerCase().replace(/^https?:\/\/(www\.|m\.|web\.)?/, '').replace(/\/$/, '');

              const idInUrl = rawId ? cleanSenderUrl.includes(rawId) : false;
              const urlMatches = cleanExpectedUrl ? (cleanSenderUrl.includes(cleanExpectedUrl) || cleanExpectedUrl.includes(cleanSenderUrl)) : false;

              if (rawId || cleanExpectedUrl) {
                isGroupMatch = Boolean(idInUrl || urlMatches);
              }
            }
          }

          const queueIndex = queue.findIndex(q => q.id === activeItem!.id) + 1;
          const postedCount = queue.filter(q => q.status === 'POSTED').length;

          // Find upcoming unposted queue items (to match and select in "Add groups" modal)
          const upcomingQueueItems = queue
            .filter(item => item.id !== activeItem!.id && (item.status === 'READY' || item.status === 'PENDING'))
            .slice(0, 30)
            .map(item => ({
              id: item.id,
              groupId: item.groupId,
              groupName: item.groupName,
              groupUrl: item.groupUrl,
            }));

          const settings = await getSettings();
          const multiGroupBatchSize = settings?.queue?.multiGroupBatchSize || 9;

          const payload: ActivePostTabPayload = {
            queueItem: activeItem,
            group,
            post,
            caption: cleanCaption,
            formattedPost: cleanCaption,
            media: activeItem.media || post?.images || [],
            queueIndex: queueIndex > 0 ? queueIndex : 1,
            totalQueueItems: queue.length,
            postedCount,
            isGroupMatch,
            expectedGroupName: group ? group.name : 'Expected Group',
            expectedGroupUrl: group ? group.url : '',
            upcomingQueueItems,
            multiGroupBatchSize,
          };

          sendResponse({ success: true, payload });
          break;
        }

        case 'OPEN_DASHBOARD': {
          let dashboardPath = 'src/pages/dashboard/index.html';
          try {
            const rootUrl = chrome.runtime.getURL('dist/src/pages/dashboard/index.html');
            const resp = await fetch(rootUrl, { method: 'HEAD' });
            if (resp.ok) {
              dashboardPath = 'dist/src/pages/dashboard/index.html';
            }
          } catch (_) {}
          const dashboardUrl = chrome.runtime.getURL(dashboardPath);
          const existingTabs = await chrome.tabs.query({ url: dashboardUrl });
          if (existingTabs.length > 0 && existingTabs[0].id) {
            await chrome.tabs.update(existingTabs[0].id, { active: true });
          } else {
            await chrome.tabs.create({ url: dashboardUrl, active: true });
          }
          sendResponse({ success: true });
          break;
        }

        case 'FOCUS_POSTING_TAB':
        case 'FOCUS_ACTIVE_POSTING_TAB': {
          const mobileMode = await isMobileBrowser();
          const focusWin = mobileMode ? null : await getActivePostingWindowId();
          const focusTab = await getActivePostingTabId();
          if (!mobileMode && focusWin && chrome.windows?.update) {
            try {
              await chrome.windows.update(focusWin, { focused: true });
            } catch {}
          }
          if (focusTab) {
            try {
              await chrome.tabs.update(focusTab, { active: true });
              if (!mobileMode && chrome.windows?.update) {
                const tab = await chrome.tabs.get(focusTab);
                if (tab.windowId) {
                  await chrome.windows.update(tab.windowId, { focused: true });
                }
              }
            } catch {}
          }
          sendResponse({ success: true });
          break;
        }

        case 'GET_DEBUG_METRICS': {
          const progress = await getDiscoveryProgress();
          sendResponse({ success: true, debugMetrics: progress.debugMetrics || null });
          break;
        }

        /* ================= AUTO-JOINER HANDLERS ================= */
        case 'START_AUTO_JOIN': {
          const rawConfig = (message.payload || {}) as AutoJoinConfig;
          const searchUrl = normalizeSearchUrl(rawConfig.searchUrl || '');
          const config: AutoJoinConfig = {
            searchUrl,
            delaySec: typeof rawConfig.delaySec === 'number' ? Math.max(0, rawConfig.delaySec) : 0,
            maxGroups: typeof rawConfig.maxGroups === 'number' ? rawConfig.maxGroups : 0,
            autoAnswerQuestions: rawConfig.autoAnswerQuestions !== false,
            defaultAnswer: rawConfig.defaultAnswer || 'Yes, I agree to the group rules and guidelines.',
            saveToGroups: rawConfig.saveToGroups !== false,
            selectedCategory: rawConfig.selectedCategory || 'Auto Joined',
          };

          await setAutoJoinConfig(config);
          await setAutoJoinState({
            status: 'SEARCHING',
            searchUrl,
            query: '',
            totalFound: 0,
            joinedCount: 0,
            requestedCount: 0,
            alreadyJoinedCount: 0,
            failedCount: 0,
            skippedCount: 0,
            currentIndex: 0,
            currentGroupName: '',
            countdownSec: 0,
            message: 'Navigating to Facebook search page...',
            groups: [],
            startedAt: Date.now(),
          });

          // Set pending auto-join flag so content script starts immediately
          await chrome.storage.local.set({
            agp_pending_auto_join: {
              active: true,
              config,
              requestedAt: Date.now(),
            },
          });

          // Open or focus Facebook tab
          const tabs = await chrome.tabs.query({ url: ['*://*.facebook.com/*', '*://facebook.com/*'] });
          let targetTab: chrome.tabs.Tab | undefined = tabs.find(t => t.url && t.url.includes('/search'));
          if (!targetTab && tabs.length > 0) {
            targetTab = tabs[0];
          }

          if (targetTab && targetTab.id) {
            await chrome.tabs.update(targetTab.id, { url: searchUrl, active: true });
            const mobileMode = await isMobileBrowser();
            if (!mobileMode && targetTab.windowId && chrome.windows?.update) {
              try { await chrome.windows.update(targetTab.windowId, { focused: true }); } catch (_) {}
            }
          } else {
            targetTab = await chrome.tabs.create({ url: searchUrl, active: true });
          }

          await logger.info('background', `Started Auto-Join on: ${searchUrl}`);
          sendResponse({ success: true, tabId: targetTab?.id, searchUrl });
          break;
        }

        case 'PAUSE_AUTO_JOIN': {
          const tabs = await chrome.tabs.query({ url: ['*://*.facebook.com/*', '*://facebook.com/*'] });
          for (const tab of tabs) {
            if (tab.id) {
              chrome.tabs.sendMessage(tab.id, { type: 'PAUSE_AUTO_JOIN' }).catch(() => {});
            }
          }
          sendResponse({ success: true });
          break;
        }

        case 'RESUME_AUTO_JOIN': {
          const tabs = await chrome.tabs.query({ url: ['*://*.facebook.com/*', '*://facebook.com/*'] });
          for (const tab of tabs) {
            if (tab.id) {
              chrome.tabs.sendMessage(tab.id, { type: 'RESUME_AUTO_JOIN' }).catch(() => {});
            }
          }
          sendResponse({ success: true });
          break;
        }

        case 'STOP_AUTO_JOIN': {
          await chrome.storage.local.remove('agp_pending_auto_join');
          const tabs = await chrome.tabs.query({ url: ['*://*.facebook.com/*', '*://facebook.com/*'] });
          for (const tab of tabs) {
            if (tab.id) {
              chrome.tabs.sendMessage(tab.id, { type: 'STOP_AUTO_JOIN' }).catch(() => {});
            }
          }
          sendResponse({ success: true });
          break;
        }

        case 'GET_AUTO_JOIN_STATE': {
          const autoState = await getAutoJoinState();
          sendResponse({ success: true, state: autoState });
          break;
        }

        case 'AUTO_JOIN_PROGRESS': {
          const pState = message.payload as AutoJoinState;
          if (pState) {
            await setAutoJoinState(pState);
          }
          sendResponse({ success: true });
          break;
        }

        case 'AUTO_JOIN_SAVE_GROUPS': {
          const p = message.payload as { group: Group };
          if (p && p.group) {
            const currentGroups = await getGroups();
            const exists = currentGroups.some(
              g => (g.groupId && g.groupId.toLowerCase() === p.group.groupId?.toLowerCase()) ||
                   (g.url && p.group.url && g.url.toLowerCase() === p.group.url.toLowerCase())
            );
            if (!exists) {
              const updatedGroups = [...currentGroups, p.group];
              await setGroups(updatedGroups);
              await logger.success('background', `Auto-joined group saved: "${p.group.name}" (Ready for posting)`);
              showNotification('Facebook Group Added', `"${p.group.name}" is now saved and ready for posting.`);
            }
          }
          sendResponse({ success: true });
          break;
        }

        case 'KEEPALIVE_PING': {
          await touchHeartbeat(sender.tab?.id);
          sendResponse({ success: true, timestamp: Date.now() });
          break;
        }

        default:
          sendResponse({ success: false, error: 'Unknown message type' });
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      console.error('[AGP:Background] Handler error:', message);
      sendResponse({ success: false, error: message });
    }
  })();

  return true; // Keep message channel open for async response
});

// Clean up window references when an automation window closes - NEVER automatically pause the queue!
if (typeof chrome !== 'undefined' && chrome.windows?.onRemoved) {
  chrome.windows.onRemoved.addListener(async (windowId) => {
    if (recyclingWindowIds.has(windowId)) {
      return;
    }
    const currentWinId = await getActivePostingWindowId();
    if (windowId === currentWinId) {
      console.log('[AGP:Worker] Dedicated posting automation window closed. Keeping queue active without auto-pausing.');
      await setActivePostingWindowId(null);
      await setActivePostingTabId(null);

      // If queue is running and not paused by user, seamlessly continue in a fresh separate window
      setTimeout(async () => {
        if (queueAdvancePromise) return;
        const state = await getQueueState();
        if (state.isRunning && !state.isPaused) {
          console.log('[AGP:Worker] Queue is running; continuing next queue item...');
          await executeNextQueueItem();
        }
      }, 450);
    } else if (windowId === activeDiscoveryWindowId) {
      console.log('[AGP:Worker] Dedicated discovery window closed.');
      activeDiscoveryWindowId = null;
    }
  });
}

// Monitor tab removal to cleanly reset tab reference and auto-recover queue if tab dies
chrome.tabs.onRemoved.addListener(async (tabId) => {
  if (recyclingTabIds.has(tabId)) {
    return;
  }
  const currentTabId = await getActivePostingTabId();
  if (tabId === currentTabId) {
    console.log('[AGP:Worker] Posting tab closed. Checking if queue needs auto-recovery...');
    await setActivePostingTabId(null);
    const state = await getQueueState();
    if (state.isRunning && !state.isPaused) {
      setTimeout(async () => {
        if (queueAdvancePromise) return;
        const freshState = await getQueueState();
        if (freshState.isRunning && !freshState.isPaused) {
          const queue = await getQueue();
          const nextItem = findNextExecutableItem(queue);
          if (nextItem) {
            console.log('[AGP:Worker] Tab removed during active queue. Auto-recovering to next item...');
            await executeNextQueueItem();
          }
        }
      }, 1000);
    }
  }
});

// ---------------------------------------------------------------------------
// Continuous Unbroken Queue Watchdog & Self-Healing Engine
// ---------------------------------------------------------------------------

let watchdogIntervalId: ReturnType<typeof setInterval> | null = null;

async function runQueueWatchdogCheck(): Promise<void> {
  try {
    const state = await getQueueState();
    if (!state.isRunning || state.isPaused) return;

    // Do not overlap with an in-flight tab transition
    if (queueAdvancePromise && Date.now() - queueAdvanceStartedAt < 25000) {
      return;
    }

    // Reset SW activity to prevent Chrome MV3 dormancy
    try { await chrome.runtime.getPlatformInfo(); } catch (_) {}

    const queue = await getQueue();
    const nextItem = findNextExecutableItem(queue);

    // If no executable items left, cleanly finalize the session
    if (!nextItem) {
      const remainingUnposted = queue.some(
        q => q.status === 'READY' || q.status === 'IN_PROGRESS' || q.status === 'WAITING_FOR_USER'
      );
      if (!remainingUnposted) {
        console.log('[AGP:Watchdog] All queue items processed. Marking session complete.');
        await setQueueState({ ...state, isRunning: false, currentItemId: null, activeTabId: null });
        await showNotification('Queue Completed', 'All eligible items in the posting queue have been processed.');
        return;
      }
    }

    // Case 1: Queue is marked running, but no item is marked current!
    if (!state.currentItemId && nextItem) {
      console.log('[AGP:Watchdog] Queue is active but idle. Triggering next queue item...');
      await executeNextQueueItem();
      return;
    }

    // Case 2: An item is active in the queue - check status, stall, or dead tab
    if (state.currentItemId) {
      const currentItem = queue.find(q => q.id === state.currentItemId);
      if (!currentItem) {
        console.warn(`[AGP:Watchdog] Current item ${state.currentItemId} not found in queue. Advancing...`);
        await executeNextQueueItem();
        return;
      }

      // If current item already finished (POSTED / SKIPPED / FAILED) while queue is active, advance immediately!
      if (currentItem.status === 'POSTED' || currentItem.status === 'SKIPPED' || currentItem.status === 'FAILED') {
        console.log(`[AGP:Watchdog] Current item ${currentItem.id} already ${currentItem.status}. Advancing to next item...`);
        await setQueueState({ ...state, currentItemId: null });
        await executeNextQueueItem();
        return;
      }

      // If item has been in progress for > 75 seconds without posting/skipping, auto-recover!
      const lastHb = await getLastHeartbeatAt();
      const hasFreshHeartbeat = lastHb > 0 && Date.now() - lastHb < 20000;
      const effectiveStart = currentItem.startedAt || lastHb || state.sessionStartedAt || 0;
      const timeInProgress = currentItem.startedAt ? Date.now() - currentItem.startedAt : (effectiveStart ? Date.now() - effectiveStart : 0);

      // Give active video/multi-photo uploads extra grace while heartbeat is alive; recover stalled/dead tabs at >75s
      const posts = await getPosts();
      const post = posts.find(p => p.id === currentItem.postId);
      const isVideoPost = Boolean(post?.images?.some(m => m.includes('video') || m.includes('data:video') || m.endsWith('.mp4')));
      const isStalled = hasFreshHeartbeat
        ? timeInProgress > (isVideoPost ? 180000 : 120000)
        : timeInProgress > 75000;

      if (isStalled) {
        console.warn(`[AGP:Watchdog] Item ${currentItem.id} stalled for ${Math.round(timeInProgress / 1000)}s (>75s). Recycling tab & auto-skipping to keep queue flowing...`);
        forceTabRecycleNext = true;
        await recordItemSkipped(currentItem.id, 'Watchdog auto-recovery: Response took too long (>75s)');
        await setQueueState({ ...state, currentItemId: null });
        await executeNextQueueItem();
        return;
      }

      // Case 3: Check if active tab is still alive and not discarded by Android memory manager
      if (state.activeTabId) {
        try {
          const tab = await chrome.tabs.get(state.activeTabId);
          if (!tab || tab.discarded) {
            console.warn('[AGP:Watchdog] Active posting tab is dead or discarded. Auto-recovering next item...');
            forceTabRecycleNext = true;
            await setActivePostingTabId(null);
            await executeNextQueueItem();
          }
        } catch {
          console.warn('[AGP:Watchdog] Active posting tab no longer exists. Auto-recovering next item...');
          await setActivePostingTabId(null);
          await executeNextQueueItem();
        }
      }
    }
  } catch (err) {
    console.warn('[AGP:Watchdog] Error in watchdog tick:', err);
  }
}

// 1. High-frequency in-memory watchdog (runs every 5 seconds while SW is awake)
if (!watchdogIntervalId) {
  watchdogIntervalId = setInterval(runQueueWatchdogCheck, 5000);
}

// 2. Alarm watchdog fallback (wakes up the SW if it goes dormant)
try {
  chrome.alarms.create('AGP_QUEUE_WATCHDOG', { periodInMinutes: 0.5 });
} catch {
  try {
    chrome.alarms.create('AGP_QUEUE_WATCHDOG', { periodInMinutes: 1 });
  } catch (_) {}
}

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'AGP_QUEUE_WATCHDOG') {
    await runQueueWatchdogCheck();
  }
});

// 3. Persistent Port Keepalive Listener (Prevents MV3 dormancy during active runs)
chrome.runtime.onConnect.addListener((port) => {
  if (port.name === 'AGP_QUEUE_KEEPALIVE') {
    port.onMessage.addListener(async () => {
      await touchHeartbeat();
      try {
        port.postMessage({ type: 'PONG', timestamp: Date.now() });
      } catch (_) {}
    });
  }
});

