import { AutoJoinState, AutoJoinConfig } from '../../types/auto-joiner';
import {
  AutoJoinerController,
  ScannedCardResult,
  extractSearchQuery,
  scanPageForGroupCards,
} from './auto-joiner-engine';
import { getGroups, setGroups, getPosts, setPosts } from '../storage/chrome-storage';
import { generateId } from '../../utils/helpers';
import { Group } from '../../types/group';
import { Post } from '../../types/post';
import {
  FontStyleType,
  applyTextStyle,
  applyHeading,
  applyBold,
  applyItalic,
  applyBulletList,
  applyNumberedList,
  applyBlockquote,
  autoBeautifyCaption,
  htmlToStyledText,
  SALES_SNIPPETS,
  DECORATIVE_DIVIDERS,
} from '../../utils/text-styler';

let autoJoinContainer: HTMLElement | null = null;
let shadowRoot: ShadowRoot | null = null;

// Local persistent draft state
let draftCaption = '';
let draftPhotos: string[] = [];
let isUploadingMedia = false;
let showLivePreview = false;
let activeTab: 'POST_AND_JOIN' | 'JOIN_ONLY' = 'POST_AND_JOIN';
let targetGroupCount = 0; // 0 = all
let pacingDelaySec = 0; // Default to 0s TURBO for super fast posting!
let isGroupsListExpanded = false;
let isDockMinimized = false;
let hasLoadedDraft = false;

// Campaign execution state
interface CampaignState {
  isRunning: boolean;
  isPaused: boolean;
  status: 'IDLE' | 'SCANNING' | 'RUNNING' | 'PAUSED' | 'COMPLETED' | 'ERROR';
  message: string;
  total: number;
  completed: number;
  skipped: number;
  failed: number;
  currentGroupName: string;
  startedAt?: number;
}

let campaignState: CampaignState = {
  isRunning: false,
  isPaused: false,
  status: 'IDLE',
  message: 'Ready to auto-join and post to Facebook groups from this search page.',
  total: 0,
  completed: 0,
  skipped: 0,
  failed: 0,
  currentGroupName: '',
};

let campaignPollTimer: any = null;

/**
 * Helper to determine if a media URL represents a video.
 */
export function isVideoMedia(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  return (
    url.startsWith('data:video') ||
    url.includes('video/') ||
    url.startsWith('blob:') ||
    /\.(mp4|mov|webm|m4v|mkv|avi)($|\?)/i.test(url)
  );
}

/**
 * Converts a File object (Photo or Video) into a usable Data URL string.
 * Photos are auto-scaled and compressed as JPEG to keep memory lightweight.
 * Videos (MP4, MOV, WEBM, MKV, M4V) are preserved with accurate video MIME headers.
 */
function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve) => {
    const isVideo =
      file.type.startsWith('video/') ||
      /\.(mp4|mov|webm|m4v|mkv|avi|3gp|flv)$/i.test(file.name);

    if (isVideo) {
      const reader = new FileReader();
      reader.onload = (e) => {
        let res = (e.target?.result as string) || '';
        if (res && (res.startsWith('data:application/octet-stream') || res.startsWith('data:;base64'))) {
          let mime = 'video/mp4';
          if (/\.webm$/i.test(file.name)) mime = 'video/webm';
          else if (/\.mov$/i.test(file.name)) mime = 'video/quicktime';
          else if (/\.mkv$/i.test(file.name)) mime = 'video/x-matroska';
          res = res.replace(/^data:[^;]*;base64/, `data:${mime};base64`);
        }
        resolve(res);
      };
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const rawUrl = (e.target?.result as string) || '';
      if (!rawUrl) return resolve('');
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;
        const maxDim = 1280;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        } else {
          resolve(rawUrl);
        }
      };
      img.onerror = () => resolve(rawUrl);
      img.src = rawUrl;
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

/**
 * Saves draft caption and photos into local storage.
 */
async function saveDraftToStorage() {
  try {
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      await chrome.storage.local.set({
        agp_search_poster_caption: draftCaption,
        agp_search_poster_photos: draftPhotos,
        agp_search_poster_delay: pacingDelaySec,
        agp_search_poster_target: targetGroupCount,
      });
    }
  } catch (err) {
    console.warn('[AGP:SearchPoster] Failed to save draft to storage:', err);
  }
}

/**
 * Loads draft caption and photos from local storage.
 */
async function loadDraftFromStorage() {
  if (hasLoadedDraft) return;
  hasLoadedDraft = true;
  try {
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      const res = await chrome.storage.local.get([
        'agp_search_poster_caption',
        'agp_search_poster_photos',
        'agp_search_poster_delay',
        'agp_search_poster_target',
      ]);
      if (typeof res?.agp_search_poster_caption === 'string') {
        draftCaption = res.agp_search_poster_caption;
      }
      if (Array.isArray(res?.agp_search_poster_photos)) {
        draftPhotos = res.agp_search_poster_photos;
      }
      if (typeof res?.agp_search_poster_delay === 'number') {
        pacingDelaySec = res.agp_search_poster_delay;
      } else {
        pacingDelaySec = 0;
      }
      if (typeof res?.agp_search_poster_target === 'number') {
        targetGroupCount = res.agp_search_poster_target;
      }
    }
  } catch (err) {
    console.warn('[AGP:SearchPoster] Failed to load draft from storage:', err);
  }
}

/**
 * Shows temporary toast message inside the shadow root dock.
 */
function showDockToast(msg: string) {
  if (!shadowRoot) return;
  const old = shadowRoot.getElementById('agp-dock-toast');
  if (old) old.remove();
  const t = document.createElement('div');
  t.id = 'agp-dock-toast';
  t.textContent = msg;
  t.style.cssText = `
    position: absolute;
    top: 14px;
    left: 50%;
    transform: translateX(-50%);
    background: #19191b;
    border: 1px solid rgba(237, 237, 237, 0.14);
    color: #ededed;
    font-size: 11px;
    font-weight: 500;
    padding: 6px 12px;
    border-radius: 8px;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
    z-index: 1000;
    pointer-events: none;
    animation: fadeInOut 2.2s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  `;
  shadowRoot.appendChild(t);
  setTimeout(() => t.remove(), 2200);
}

/**
 * Renders live Facebook post preview HTML from markdown/Unicode caption.
 */
function renderPreviewCaptionHtml(caption: string): string {
  if (!caption || !caption.trim()) {
    return '<span style="color: #85858b;">No caption written yet. Use the toolbar above to format your post or paste listing copy.</span>';
  }
  const escapeHtml = (str: string) => str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const formatInline = (text: string) => {
    let out = escapeHtml(text);
    out = out.replace(/\*\*(.+?)\*\*/g, '<strong style="font-weight: 600; color: #ededed;">$1</strong>');
    out = out.replace(/\*([^*\n]+?)\*/g, '<em style="font-style: italic; color: #ededed;">$1</em>');
    out = out.replace(/~~(.+?)~~/g, '<s style="color: #85858b;">$1</s>');
    out = out.replace(/&lt;u&gt;(.+?)&lt;\/u&gt;/g, '<u style="text-decoration: underline;">$1</u>');
    out = out.replace(/`([^`\n]+?)`/g, '<code style="background: rgba(237,237,237,0.08); padding: 1px 4px; border-radius: 3px; font-family: ui-monospace, monospace;">$1</code>');
    return out;
  };

  const lines = caption.split('\n');
  const parts: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();
    if (!trimmed) {
      parts.push('<div style="height: 8px;"></div>');
      continue;
    }
    if (trimmed.startsWith('# ')) {
      parts.push(`<h1 style="font-size: 14px; font-weight: 600; color: #ededed; margin: 4px 0 2px 0; line-height: 1.35;">${formatInline(trimmed.replace(/^#\s*/, ''))}</h1>`);
      continue;
    }
    if (trimmed.startsWith('## ') || trimmed.startsWith('### ')) {
      parts.push(`<h2 style="font-size: 12.5px; font-weight: 600; color: #ededed; margin: 3px 0 2px 0; line-height: 1.35;">${formatInline(trimmed.replace(/^#{2,3}\s*/, ''))}</h2>`);
      continue;
    }
    if (trimmed.startsWith('> ') || trimmed.startsWith('❝')) {
      const clean = trimmed.replace(/^>\s*/, '').replace(/^[❝❞]\s*/, '');
      parts.push(`<blockquote style="border-left: 2px solid #3b82f6; background: rgba(59, 130, 246, 0.08); padding: 4px 8px; margin: 4px 0; border-radius: 0 4px 4px 0; font-size: 11px; color: #a1a1a6;">${formatInline(clean)}</blockquote>`);
      continue;
    }
    if (/^[•✓✔➤➔★⭐◆❖]/.test(trimmed) || /^[\-*–—]\s+/.test(trimmed)) {
      const marker = trimmed.match(/^([•✓✔➤➔★⭐◆❖\-*–—]+)\s*(.*)$/);
      const icon = marker ? marker[1] : '•';
      const text = marker ? marker[2] : trimmed;
      parts.push(`<div style="display: flex; align-items: flex-start; gap: 6px; padding-left: 4px; font-size: 11.5px; line-height: 1.45; color: #ededed;"><span style="color: #60a5fa; font-weight: 600; flex-shrink: 0;">${escapeHtml(icon)}</span><span>${formatInline(text)}</span></div>`);
      continue;
    }
    if (/^(\d+)[\.\)]\s+/.test(trimmed)) {
      const marker = trimmed.match(/^(\d+)[\.\)]\s+(.*)$/);
      const num = marker ? marker[1] : '1';
      const text = marker ? marker[2] : trimmed;
      parts.push(`<div style="display: flex; align-items: flex-start; gap: 6px; padding-left: 4px; font-size: 11.5px; line-height: 1.45; color: #ededed;"><span style="color: #a1a1a6; font-weight: 600; flex-shrink: 0; font-variant-numeric: tabular-nums;">${escapeHtml(num)}.</span><span>${formatInline(text)}</span></div>`);
      continue;
    }
    parts.push(`<div style="font-size: 11.5px; line-height: 1.45; color: #ededed;">${formatInline(rawLine)}</div>`);
  }
  return parts.join('');
}

/**
 * Injects or updates the floating Auto-Join & Post Commander widget on Facebook search pages.
 */
export async function renderAutoJoinerDock(config?: AutoJoinConfig) {
  if (typeof document === 'undefined') return;

  await loadDraftFromStorage();

  const controller = AutoJoinerController.getInstance();
  const state = controller.getState();

  if (!autoJoinContainer || (document.body && !document.body.contains(autoJoinContainer))) {
    autoJoinContainer = document.createElement('div');
    autoJoinContainer.id = 'agp-auto-joiner-root';
    const isMobileViewport = window.innerWidth <= 640;
    autoJoinContainer.style.cssText = `
      position: fixed;
      bottom: ${isMobileViewport ? '10px' : '24px'};
      right: ${isMobileViewport ? '10px' : '24px'};
      ${isMobileViewport ? 'left: 10px; max-width: calc(100vw - 20px);' : ''}
      z-index: 2147483646;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    `;
    shadowRoot = autoJoinContainer.attachShadow({ mode: 'open' });
    document.body.appendChild(autoJoinContainer);

    // Subscribe to auto-joiner controller changes
    controller.subscribe(newState => {
      updateDockContent(newState, config);
    });

    // Check if background queue is already running
    checkInitialQueueStatus(config);
  }

  updateDockContent(state, config);
  startSearchPageAutoScanner(config);
}

let searchAutoScanTimer: any = null;
let lastDetectedCount = -1;
let searchPageObserver: MutationObserver | null = null;

/**
 * Rapidly updates DOM elements in the assistant dock when new groups are detected,
 * without interrupting the user's focus or typing in the caption textarea.
 */
function refreshDiscoveredGroupsInDock(cards: ScannedCardResult[]) {
  if (!shadowRoot) return;
  const count = cards.length;

  // 1. Update preview toggle count
  const toggleEl = shadowRoot.getElementById('btn-toggle-groups');
  if (toggleEl) {
    const strongEl = toggleEl.querySelector('strong');
    if (strongEl) {
      strongEl.textContent = `${count} Groups`;
    }
  }

  // 2. Update select dropdown option 0
  const optZero = shadowRoot.querySelector('#agp-select-target option[value="0"]');
  if (optZero) {
    optZero.textContent = `All Found (${count})`;
  }

  // 3. Update Start campaign button text
  const startBtn = shadowRoot.getElementById('btn-start-campaign');
  if (startBtn && !campaignState.isRunning) {
    const target = targetGroupCount > 0 ? targetGroupCount : count;
    startBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 3 20 12 6 21 6 3"></polygon></svg><span>Start join and post (${target})</span>`;
  }

  // 4. Update group list box if visible
  const listBox = shadowRoot.querySelector('.groups-list-box');
  if (listBox) {
    if (cards.length > 0) {
      listBox.innerHTML = cards
        .map(
          s => `
        <div class="group-row">
          <span style="max-width: 260px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${s.item.name}">
            ${s.item.name}
          </span>
          <span class="group-badge" style="background: ${s.item.privacy === 'PUBLIC' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)'}; color: ${s.item.privacy === 'PUBLIC' ? '#34d399' : '#fbbf24'};">
            ${s.item.privacy}
          </span>
        </div>
      `
        )
        .join('');
    } else {
      listBox.innerHTML = `<div style="text-align: center; color: #64748b; font-size: 11px; padding: 10px;">Scrolling page to detect group cards...</div>`;
    }
  }

  // 5. Update stats grid in JOIN ONLY mode
  const foundStat = shadowRoot.querySelector('.stats-grid .stat-item:first-child .stat-num');
  if (foundStat) {
    foundStat.textContent = String(count);
  }
}

/**
 * Actively monitors Facebook search page hydration, scrolling, and DOM mutations
 * to continuously update detected groups and count in real-time.
 */
function startSearchPageAutoScanner(config?: AutoJoinConfig) {
  if (searchAutoScanTimer) return;

  const scanAndSync = () => {
    if (campaignState.isRunning) return;
    const cards = scanPageForGroupCards();
    if (cards.length !== lastDetectedCount) {
      lastDetectedCount = cards.length;
      refreshDiscoveredGroupsInDock(cards);

      // If user is not currently typing in textarea or viewing list, safely refresh state
      const isFocused = shadowRoot?.activeElement?.id === 'agp-caption-input';
      if (!isFocused && !isGroupsListExpanded) {
        const controller = AutoJoinerController.getInstance();
        updateDockContent(controller.getState(), config);
      }
    }
  };

  searchAutoScanTimer = setInterval(scanAndSync, 1200);

  // Staggered early scans as Facebook React hydrates search feed
  setTimeout(scanAndSync, 300);
  setTimeout(scanAndSync, 800);
  setTimeout(scanAndSync, 1600);
  setTimeout(scanAndSync, 3000);

  // Window scroll event (debounced)
  let scrollDebounce: any = null;
  window.addEventListener('scroll', () => {
    if (scrollDebounce) clearTimeout(scrollDebounce);
    scrollDebounce = setTimeout(scanAndSync, 300);
  }, { passive: true });

  // DOM MutationObserver for infinite scroll & GraphQL insertions
  if (typeof MutationObserver !== 'undefined' && document.body) {
    if (searchPageObserver) searchPageObserver.disconnect();
    searchPageObserver = new MutationObserver(() => {
      if (scrollDebounce) clearTimeout(scrollDebounce);
      scrollDebounce = setTimeout(scanAndSync, 450);
    });
    searchPageObserver.observe(document.body, { childList: true, subtree: true });
  }
}

/**
 * Checks if background queue is already active when page loads.
 */
function checkInitialQueueStatus(config?: AutoJoinConfig) {
  try {
    if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
      chrome.runtime.sendMessage({ type: 'GET_QUEUE_STATE' }, (resp) => {
        const qState = (resp as any)?.state || (resp as any)?.payload?.state;
        const qStats = (resp as any)?.stats || (resp as any)?.payload?.stats;
        if (resp?.success && qState?.isRunning) {
          campaignState.isRunning = true;
          campaignState.isPaused = Boolean(qState.isPaused);
          campaignState.status = qState.isPaused ? 'PAUSED' : 'RUNNING';
          campaignState.total = qStats?.total || 0;
          campaignState.completed = qStats?.completed || 0;
          campaignState.failed = qStats?.failed || 0;
          campaignState.skipped = qStats?.skipped || 0;
          campaignState.currentGroupName = qState.expectedGroupName || 'Facebook Group';
          campaignState.message = `Auto-posting in progress (${campaignState.completed}/${campaignState.total} done)...`;
          startCampaignPolling();
          const controller = AutoJoinerController.getInstance();
          updateDockContent(controller.getState(), config);
        }
      });
    }
  } catch (_) {}
}

/**
 * Starts continuous polling while posting campaign is executing.
 */
function startCampaignPolling() {
  if (campaignPollTimer) clearInterval(campaignPollTimer);

  campaignPollTimer = setInterval(() => {
    try {
      if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
        chrome.runtime.sendMessage({ type: 'GET_QUEUE_STATE' }, (resp) => {
          if (chrome.runtime.lastError || !resp?.success) return;

          const qState = (resp as any)?.state || (resp as any)?.payload?.state;
          const qStats = (resp as any)?.stats || (resp as any)?.payload?.stats;

          if (!qState || !qStats) return;

          if (qState.isRunning) {
            campaignState.isRunning = true;
            campaignState.isPaused = Boolean(qState.isPaused);
            campaignState.status = qState.isPaused ? 'PAUSED' : 'RUNNING';
            campaignState.total = qStats.total || 0;
            campaignState.completed = qStats.completed || 0;
            campaignState.failed = qStats.failed || 0;
            campaignState.skipped = qStats.skipped || 0;
            campaignState.currentGroupName = qState.expectedGroupName || '';
            campaignState.message = campaignState.isPaused
              ? 'Campaign paused by user.'
              : `🚀 Posting to: "${campaignState.currentGroupName || 'Group'}" (${campaignState.completed}/${campaignState.total} done)...`;
          } else {
            // Queue completed or stopped
            if (campaignState.isRunning) {
              campaignState.isRunning = false;
              campaignState.isPaused = false;
              campaignState.status = 'COMPLETED';
              campaignState.completed = qStats.completed || campaignState.completed;
              campaignState.total = qStats.total || campaignState.total;
              campaignState.message = `🎉 Campaign Finished! Successfully posted to ${campaignState.completed} groups.`;
              clearInterval(campaignPollTimer);
              campaignPollTimer = null;
            }
          }

          const controller = AutoJoinerController.getInstance();
          updateDockContent(controller.getState());
        });
      }
    } catch (_) {
      if (campaignPollTimer) {
        clearInterval(campaignPollTimer);
        campaignPollTimer = null;
      }
    }
  }, 1000);
}

/**
 * Renders and attaches all event handlers inside the shadow DOM.
 */
function updateDockContent(state: AutoJoinState, initialConfig?: AutoJoinConfig) {
  if (!shadowRoot) return;

  const query = extractSearchQuery(window.location.href);
  const scannedCards = scanPageForGroupCards();
  const detectedGroupCount = scannedCards.length || state.totalFound;

  const photoCount = draftPhotos.filter(p => !isVideoMedia(p)).length;
  const videoCount = draftPhotos.filter(p => isVideoMedia(p)).length;
  let mediaSummaryLabel = '0 Media';
  if (photoCount > 0 && videoCount > 0) {
    mediaSummaryLabel = `${photoCount} Photos + ${videoCount} Video${videoCount > 1 ? 's' : ''}`;
  } else if (videoCount > 0) {
    mediaSummaryLabel = `${videoCount} Video${videoCount > 1 ? 's' : ''}`;
  } else if (photoCount > 0) {
    mediaSummaryLabel = `${photoCount} Photo${photoCount > 1 ? 's' : ''}`;
  }

  const isAutoJoinRunning = state.status === 'SEARCHING' || state.status === 'JOINING';
  const isCampaignRunning = campaignState.isRunning && !campaignState.isPaused;
  const isCampaignPaused = campaignState.isPaused;
  const isAnyRunning = isAutoJoinRunning || isCampaignRunning;

  // Status Color
  const statusColor = isCampaignRunning
    ? '#4cc38a'
    : isCampaignPaused
    ? '#e5a044'
    : state.status === 'JOINING'
    ? '#4cc38a'
    : state.status === 'SEARCHING'
    ? '#60a5fa'
    : state.status === 'PAUSED'
    ? '#e5a044'
    : campaignState.status === 'COMPLETED'
    ? '#4cc38a'
    : '#60a5fa';

  // Minimized Floating Pill View
  if (isDockMinimized) {
    if (autoJoinContainer) {
      autoJoinContainer.style.left = 'auto';
      autoJoinContainer.style.width = 'auto';
      autoJoinContainer.style.right = window.innerWidth <= 640 ? '12px' : '24px';
      autoJoinContainer.style.bottom = window.innerWidth <= 640 ? '12px' : '24px';
    }
    const summaryText = campaignState.isRunning
      ? `Posting ${campaignState.completed}/${campaignState.total}`
      : isAutoJoinRunning
      ? `Joining ${state.joinedCount}`
      : `Group assistant · ${detectedGroupCount}`;

    shadowRoot.innerHTML = `
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .mini-badge {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #19191b;
          border: 1px solid rgba(237, 237, 237, 0.14);
          border-radius: 9999px;
          padding: 8px 14px;
          box-shadow: 0 12px 28px rgba(0, 0, 0, 0.55);
          color: #ededed;
          cursor: pointer;
          font-variant-numeric: tabular-nums;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          transition: background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), border-color 150ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .mini-badge:hover {
          background: #232325;
          border-color: rgba(237, 237, 237, 0.24);
        }
        .dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: ${statusColor};
          ${isAnyRunning ? 'animation: statusFade 1.8s ease-in-out infinite;' : ''}
        }
        @keyframes statusFade {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.45; }
        }
      </style>
      <div id="agp-dock-expand" class="mini-badge">
        <div class="dot"></div>
        <span style="font-size: 12px; font-weight: 600; letter-spacing: -0.01em;">${summaryText}</span>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#85858b" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"></polyline><polyline points="9 21 3 21 3 15"></polyline><line x1="21" y1="3" x2="14" y2="10"></line><line x1="3" y1="21" x2="10" y2="14"></line></svg>
      </div>
    `;

    const expandEl = shadowRoot.getElementById('agp-dock-expand');
    if (expandEl) {
      expandEl.onclick = () => {
        isDockMinimized = false;
        updateDockContent(state, initialConfig);
      };
    }
    return;
  }

  // Full Expanded Dock Card View
  if (autoJoinContainer) {
    const isMobile = window.innerWidth <= 640;
    autoJoinContainer.style.left = isMobile ? '8px' : 'auto';
    autoJoinContainer.style.right = isMobile ? '8px' : '24px';
    autoJoinContainer.style.bottom = isMobile ? '8px' : '24px';
    autoJoinContainer.style.width = isMobile ? 'calc(100vw - 16px)' : 'auto';
  }

  const percentCompleted =
    campaignState.total > 0
      ? Math.min(100, Math.round((campaignState.completed / campaignState.total) * 100))
      : 0;

  shadowRoot.innerHTML = `
    <style>
      * { box-sizing: border-box; margin: 0; padding: 0; }
      
      .dock-card {
        width: 408px;
        max-width: calc(100vw - 32px);
        max-height: calc(100vh - 40px);
        overflow-y: auto;
        background: #141415;
        border: 1px solid rgba(237, 237, 237, 0.14);
        border-radius: 14px;
        box-shadow: 0 18px 44px rgba(0, 0, 0, 0.65);
        color: #ededed;
        padding: 16px;
        font-variant-numeric: tabular-nums;
        transition: border-color 150ms cubic-bezier(0.22, 1, 0.36, 1);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      @media (max-width: 640px) {
        .dock-card {
          width: 100% !important;
          max-width: 100% !important;
          max-height: 80dvh !important;
          border-radius: 12px !important;
          padding: 12px !important;
        }
        .header {
          padding-bottom: 8px !important;
          margin-bottom: 8px !important;
        }
        .tb-btn {
          padding: 4px 6px !important;
          font-size: 11px !important;
        }
        .tb-select {
          max-width: 110px !important;
          font-size: 11px !important;
        }
      }
      .dock-card::-webkit-scrollbar {
        width: 6px;
      }
      .dock-card::-webkit-scrollbar-track {
        background: transparent;
      }
      .dock-card::-webkit-scrollbar-thumb {
        background: rgba(237, 237, 237, 0.14);
        border-radius: 3px;
      }
      .dock-card:hover {
        border-color: rgba(237, 237, 237, 0.2);
      }
      
      /* Header */
      .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 12px;
        padding-bottom: 12px;
        border-bottom: 1px solid rgba(237, 237, 237, 0.08);
      }
      .title-group {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .badge-icon {
        width: 28px;
        height: 28px;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .title {
        font-size: 13px;
        font-weight: 600;
        letter-spacing: -0.01em;
        color: #ededed;
      }
      .subtitle {
        font-size: 11px;
        color: #85858b;
        max-width: 190px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .status-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 3px 8px;
        border-radius: 6px;
        font-size: 11px;
        font-weight: 500;
        background: #232325;
        color: ${statusColor};
        border: 1px solid rgba(237, 237, 237, 0.08);
      }
      .status-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: ${statusColor};
        ${isAnyRunning ? 'animation: statusFade 1.8s ease-in-out infinite;' : ''}
      }
      @keyframes statusFade {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.45; }
      }
      .icon-btn {
        background: transparent;
        border: none;
        color: #85858b;
        cursor: pointer;
        font-size: 13px;
        width: 24px;
        height: 24px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border-radius: 6px;
        transition: background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), color 150ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .icon-btn:hover {
        color: #ededed;
        background: #232325;
      }

      /* Tabs */
      .tabs-nav {
        display: flex;
        background: #0f0f10;
        border-radius: 8px;
        padding: 3px;
        gap: 4px;
        margin-bottom: 12px;
        border: 1px solid rgba(237, 237, 237, 0.08);
      }
      .tab-btn {
        flex: 1;
        height: 30px;
        padding: 0 10px;
        border: none;
        border-radius: 6px;
        background: transparent;
        color: #a1a1a6;
        font-size: 11px;
        font-weight: 500;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        transition: background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), color 150ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .tab-btn.active {
        background: #232325;
        color: #ededed;
        border: 1px solid rgba(237, 237, 237, 0.08);
      }
      .tab-btn:hover:not(.active) {
        color: #ededed;
      }

      /* Form Elements */
      .form-section {
        margin-bottom: 12px;
      }
      .label-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 6px;
      }
      .form-label {
        font-size: 11px;
        font-weight: 500;
        color: #a1a1a6;
        display: flex;
        align-items: center;
        gap: 5px;
      }
      .action-link {
        font-size: 11px;
        color: #60a5fa;
        background: transparent;
        border: none;
        cursor: pointer;
        font-weight: 500;
        padding: 1px 4px;
      }
      .action-link:hover {
        color: #93c5fd;
        text-decoration: underline;
      }

      /* Design Toolbar */
      .design-toolbar {
        background: #19191b;
        border: 1px solid rgba(237, 237, 237, 0.1);
        border-bottom: none;
        border-radius: 8px 8px 0 0;
        padding: 6px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .toolbar-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 4px;
      }
      .tb-btn {
        background: #232325;
        border: 1px solid rgba(237, 237, 237, 0.08);
        border-radius: 5px;
        color: #ededed;
        font-size: 11px;
        font-weight: 500;
        padding: 3px 7px;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        transition: background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), border-color 150ms cubic-bezier(0.22, 1, 0.36, 1);
        user-select: none;
      }
      .tb-btn:hover {
        background: #2c2c2f;
        border-color: rgba(237, 237, 237, 0.18);
      }
      .tb-btn.active {
        background: #2563eb;
        border-color: #2563eb;
        color: #ffffff;
      }
      .tb-btn-auto {
        background: rgba(59, 130, 246, 0.12);
        border-color: rgba(59, 130, 246, 0.3);
        color: #60a5fa;
      }
      .tb-btn-auto:hover {
        background: rgba(59, 130, 246, 0.22);
        border-color: rgba(59, 130, 246, 0.45);
        color: #ededed;
      }
      .tb-select {
        background: #141415;
        border: 1px solid rgba(237, 237, 237, 0.12);
        border-radius: 5px;
        color: #ededed;
        font-size: 10.5px;
        font-weight: 500;
        padding: 3px 6px;
        outline: none;
        cursor: pointer;
      }
      .tb-select:focus {
        border-color: #3b82f6;
      }
      .tb-select-sales {
        color: #ededed;
      }
      .fb-preview-card {
        background: #19191b;
        border: 1px solid rgba(237, 237, 237, 0.1);
        border-radius: 10px;
        padding: 12px;
        margin-top: 8px;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      @keyframes fadeInOut {
        0% { opacity: 0; transform: translate(-50%, -4px); }
        15% { opacity: 1; transform: translate(-50%, 0); }
        80% { opacity: 1; transform: translate(-50%, 0); }
        100% { opacity: 0; transform: translate(-50%, -4px); }
      }

      .caption-input {
        width: 100%;
        min-height: 76px;
        max-height: 140px;
        resize: vertical;
        background: #0f0f10;
        border: 1px solid rgba(237, 237, 237, 0.1);
        border-radius: 0 0 8px 8px;
        border-top: none;
        padding: 8px 10px;
        font-size: 12px;
        line-height: 1.5;
        color: #ededed;
        font-family: inherit;
        transition: border-color 150ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .caption-input:focus {
        outline: none;
        border-color: #3b82f6;
      }
      .caption-input::placeholder {
        color: #85858b;
      }
      .char-count {
        font-size: 10px;
        color: #85858b;
        text-align: right;
        margin-top: 3px;
        font-variant-numeric: tabular-nums;
      }

      /* Photos & Videos Preview Area */
      .photos-container {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        align-items: center;
        margin-top: 6px;
        padding: 8px;
        border-radius: 8px;
        background: #19191b;
        border: 1px dashed rgba(237, 237, 237, 0.14);
        transition: border-color 150ms cubic-bezier(0.22, 1, 0.36, 1), background-color 150ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .photos-container.drag-over {
        border-color: #3b82f6;
        background: rgba(59, 130, 246, 0.1);
      }
      .photo-thumb-wrapper {
        position: relative;
        width: 60px;
        height: 60px;
        border-radius: 8px;
        overflow: hidden;
        border: 1px solid rgba(237, 237, 237, 0.14);
        background: #0f0f10;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .photo-thumb-wrapper.is-video {
        border-color: rgba(76, 195, 138, 0.45);
      }
      .photo-thumb-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        border-radius: 7px;
        display: block;
      }
      .photo-thumb-video {
        background: #0f0f10;
        pointer-events: none;
      }
      .media-video-overlay {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: flex-end;
        justify-content: center;
        padding-bottom: 3px;
        background: linear-gradient(to top, rgba(15,15,16,0.8) 0%, transparent 60%);
        pointer-events: none;
      }
      .media-video-badge {
        background: #232325;
        color: #4cc38a;
        border: 1px solid rgba(76, 195, 138, 0.35);
        font-size: 8px;
        font-weight: 600;
        padding: 1px 4px;
        border-radius: 3px;
        display: inline-flex;
        align-items: center;
      }
      .media-index-pill {
        position: absolute;
        top: 2px;
        left: 2px;
        background: rgba(15, 15, 16, 0.85);
        color: #ededed;
        font-size: 8px;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        padding: 1px 4px;
        border-radius: 3px;
        pointer-events: none;
        z-index: 2;
      }
      .photo-remove-btn {
        position: absolute;
        top: 2px;
        right: 2px;
        width: 16px;
        height: 16px;
        background: #141415;
        border: 1px solid rgba(237, 237, 237, 0.2);
        color: #ededed;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 9px;
        font-weight: 600;
        cursor: pointer;
        transition: background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), border-color 150ms cubic-bezier(0.22, 1, 0.36, 1);
        z-index: 5;
      }
      .photo-remove-btn:hover {
        background: #e5484d;
        border-color: #e5484d;
      }
      .btn-add-photos {
        min-height: 60px;
        padding: 6px 12px;
        background: #141415;
        border: 1px dashed rgba(237, 237, 237, 0.2);
        border-radius: 8px;
        color: #a1a1a6;
        font-size: 11px;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 3px;
        transition: background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), border-color 150ms cubic-bezier(0.22, 1, 0.36, 1), color 150ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .btn-add-photos:hover {
        background: #232325;
        border-color: #3b82f6;
        color: #ededed;
      }
      .media-uploading-card {
        width: 60px;
        height: 60px;
        border-radius: 8px;
        border: 1px dashed rgba(59, 130, 246, 0.45);
        background: rgba(59, 130, 246, 0.1);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 4px;
        color: #60a5fa;
        font-size: 9px;
        font-weight: 500;
      }
      .media-spinner {
        width: 14px;
        height: 14px;
        border: 2px solid rgba(96, 165, 250, 0.25);
        border-top-color: #60a5fa;
        border-radius: 50%;
        animation: spin 0.8s linear infinite;
      }
      @keyframes spin {
        to { transform: rotate(360deg); }
      }

      /* Options Grid */
      .options-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        margin-bottom: 12px;
      }
      .select-box {
        width: 100%;
        height: 32px;
        background: #19191b;
        border: 1px solid rgba(237, 237, 237, 0.12);
        border-radius: 8px;
        padding: 0 8px;
        font-size: 11px;
        color: #ededed;
        font-family: inherit;
        outline: none;
        cursor: pointer;
      }
      .select-box:focus {
        border-color: #3b82f6;
      }

      /* Discovered Groups Accordion */
      .groups-preview-toggle {
        display: flex;
        align-items: center;
        justify-content: space-between;
        background: #19191b;
        border: 1px solid rgba(237, 237, 237, 0.08);
        border-radius: 8px;
        padding: 7px 10px;
        font-size: 11px;
        font-weight: 500;
        color: #a1a1a6;
        cursor: pointer;
        margin-bottom: 12px;
        transition: background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), color 150ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .groups-preview-toggle:hover {
        background: #232325;
        color: #ededed;
      }
      .groups-list-box {
        max-height: 120px;
        overflow-y: auto;
        background: #0f0f10;
        border: 1px solid rgba(237, 237, 237, 0.08);
        border-radius: 8px;
        padding: 6px;
        margin-bottom: 12px;
      }
      .group-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 4px 6px;
        border-radius: 5px;
        font-size: 11px;
        color: #ededed;
      }
      .group-row:hover {
        background: #19191b;
      }
      .group-badge {
        font-size: 9px;
        padding: 1px 5px;
        border-radius: 4px;
        font-weight: 500;
      }

      /* Stats & Progress */
      .stats-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 6px;
        margin-bottom: 10px;
        background: #19191b;
        padding: 10px 6px;
        border-radius: 10px;
        border: 1px solid rgba(237, 237, 237, 0.08);
      }
      .stat-item {
        text-align: center;
      }
      .stat-num {
        font-size: 15px;
        font-weight: 600;
        color: #ededed;
        line-height: 1.2;
        font-variant-numeric: tabular-nums;
      }
      .stat-label {
        font-size: 10px;
        color: #85858b;
        font-weight: 500;
        margin-top: 2px;
      }
      .message-box {
        background: #19191b;
        border: 1px solid rgba(237, 237, 237, 0.08);
        border-radius: 8px;
        padding: 9px 12px;
        font-size: 11px;
        color: #a1a1a6;
        margin-bottom: 10px;
        min-height: 36px;
        display: flex;
        align-items: center;
        line-height: 1.4;
      }
      .progress-container {
        height: 4px;
        background: #232325;
        border-radius: 2px;
        overflow: hidden;
        margin-bottom: 12px;
      }
      .progress-bar {
        height: 100%;
        background: #2563eb;
        transition: width 300ms cubic-bezier(0.22, 1, 0.36, 1);
      }

      /* Buttons */
      .btn-row {
        display: flex;
        gap: 8px;
        margin-bottom: 10px;
      }
      .btn {
        flex: 1;
        height: 36px;
        padding: 0 14px;
        border: none;
        border-radius: 8px;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        transition: background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), opacity 150ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .btn-post-primary {
        background: #2563eb;
        color: #ffffff;
      }
      .btn-post-primary:hover {
        background: #1d4ed8;
      }
      .btn-join-primary {
        background: #ededed;
        color: #141415;
      }
      .btn-join-primary:hover {
        background: #d8d8dc;
      }
      .btn-pause {
        background: #e5a044;
        color: #141415;
      }
      .btn-pause:hover {
        background: #d4923a;
      }
      .btn-stop {
        background: #e5484d;
        color: #ffffff;
      }
      .btn-stop:hover {
        background: #cd3a3f;
      }

      /* Footer */
      .footer-actions {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-top: 10px;
        border-top: 1px solid rgba(237, 237, 237, 0.08);
      }
      .link-btn {
        background: transparent;
        border: none;
        color: #60a5fa;
        font-size: 11px;
        font-weight: 500;
        cursor: pointer;
        padding: 2px 4px;
      }
      .link-btn:hover { color: #93c5fd; text-decoration: underline; }
    </style>

    <div class="dock-card">
      <!-- Header -->
      <div class="header">
        <div class="title-group">
          <div class="badge-icon">
            <svg width="26" height="26" viewBox="0 0 28 28" fill="none">
              <rect x="2" y="2" width="24" height="24" rx="6" fill="#2563EB"/>
              <path d="M8.5 10.5H15.5V17.5" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.45"/>
              <path d="M9.5 18.5L18.5 9.5M18.5 9.5H12.5M18.5 9.5V15.5" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div>
            <div class="title">Facebook Group Assistant</div>
            <div class="subtitle" title="${query ? query : 'Facebook Groups'}">
              ${query ? `Search: "${query}"` : 'Group search results'}
            </div>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 4px;">
          <div class="status-pill">
            <div class="status-dot"></div>
            <span>${isCampaignRunning ? 'Posting' : isCampaignPaused ? 'Paused' : isAutoJoinRunning ? 'Joining' : state.status.charAt(0) + state.status.slice(1).toLowerCase()}</span>
          </div>
          <button id="agp-dock-min" class="icon-btn" title="Minimize">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          </button>
          <button id="agp-dock-close" class="icon-btn" title="Dismiss">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
      </div>

      <!-- Mode Switcher Tabs -->
      <div class="tabs-nav">
        <button id="tab-post" class="tab-btn ${activeTab === 'POST_AND_JOIN' ? 'active' : ''}">
          <span>Auto-join & post</span>
        </button>
        <button id="tab-join" class="tab-btn ${activeTab === 'JOIN_ONLY' ? 'active' : ''}">
          <span>Join only</span>
        </button>
      </div>

      ${
        activeTab === 'POST_AND_JOIN'
          ? `
        <!-- ================= POST & JOIN MODE ================= -->
        <!-- Caption Section -->
        <div class="form-section">
          <div class="label-row">
            <label class="form-label">
              <span>Post caption</span>
            </label>
            <div style="display: flex; align-items: center; gap: 8px;">
              ${
                draftCaption
                  ? `<button id="btn-clear-caption" class="action-link">Clear</button>`
                  : ''
              }
              <span class="char-count" style="margin-top: 0;">${draftCaption.length} chars</span>
            </div>
          </div>

          <!-- Design Toolbar -->
          <div class="design-toolbar">
            <!-- Row 1: Facebook Text Formatting Tools -->
            <div class="toolbar-row">
              <button type="button" id="tb-h1" class="tb-btn" title="Heading 1 (H1)">H1</button>
              <button type="button" id="tb-h2" class="tb-btn" title="Heading 2 (H2)">H2</button>
              <button type="button" id="tb-bold" class="tb-btn" title="Bold (**text**)"><strong>B</strong></button>
              <button type="button" id="tb-italic" class="tb-btn" title="Italic (*text*)"><em style="font-style: italic; font-family: serif;">I</em></button>
              <button type="button" id="tb-strike" class="tb-btn" title="Strikethrough" style="text-decoration: line-through;">S</button>
              <button type="button" id="tb-bullets" class="tb-btn" title="Bullet list">• List</button>
              <button type="button" id="tb-numbers" class="tb-btn" title="Numbered list">1. List</button>
              <button type="button" id="tb-quote" class="tb-btn" title="Blockquote">Quote</button>
              <select id="tb-select-style" class="tb-select" title="Unicode text styles">
                <option value="" disabled selected>Style</option>
                <option value="sans-bold">𝘀𝗮𝗹𝗲 (Sans Bold)</option>
                <option value="sans-italic">𝘴𝘢𝘭𝘦 (Sans Italic)</option>
                <option value="sans-bold-italic">𝙨𝙖𝙡𝙚 (Bold Italic)</option>
                <option value="serif-bold">𝐬𝐚ｌｅ (Serif Bold)</option>
                <option value="serif-italic">𝑠𝑎ｌｅ (Serif Italic)</option>
                <option value="script">𝓈𝒶𝓁ℯ (Cursive Script)</option>
                <option value="bold-script">𝓼𝓪𝓵𝓮 (Bold Script)</option>
                <option value="fraktur">𝔰𝔞𝔩𝔢 (Gothic Fraktur)</option>
                <option value="bold-fraktur">𝖌𝖔𝖙𝖍𝖎𝖌 (Bold Gothic)</option>
                <option value="double-struck">𝕕𝕠𝕦𝕓𝕝𝕖 (Double Struck)</option>
                <option value="bubble">ⓑⓤⓑⓑⓛⓔ (Bubble)</option>
                <option value="bubble-black">🅑🅤🅑🅑🅛🅔 (Black Bubble)</option>
                <option value="square">🅂🅀🅄🄰🅁🄴 (Square)</option>
                <option value="square-black">🅰🅱🅲 (Black Square)</option>
                <option value="small-caps">ѕᴍᴀʟʟ ᴄᴀᴘs (Small Caps)</option>
                <option value="monospace">𝚜𝚊ｌ𝚎 (Monospace)</option>
                <option value="normal">sale (Clear style)</option>
              </select>
            </div>

            <!-- Row 2: Sales Snippets, Dividers, Structure & Live Preview -->
            <div class="toolbar-row" style="justify-content: space-between; border-top: 1px solid rgba(237, 237, 237, 0.08); padding-top: 5px;">
              <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 4px;">
                <button type="button" id="tb-auto-design" class="tb-btn tb-btn-auto" title="Structure listing copy">
                  <span>Auto-format</span>
                </button>
                <select id="tb-select-sales" class="tb-select tb-select-sales" title="Insert listing details">
                  <option value="" disabled selected>Snippets</option>
                  ${SALES_SNIPPETS.map(s => `<option value="${s.id}">${s.name}</option>`).join('')}
                </select>
                <select id="tb-select-borders" class="tb-select" title="Insert divider">
                  <option value="" disabled selected>Dividers</option>
                  ${DECORATIVE_DIVIDERS.map(d => `<option value="${d.value}">${d.name}</option>`).join('')}
                </select>
              </div>
              <button type="button" id="tb-btn-preview" class="tb-btn ${showLivePreview ? 'active' : ''}" title="Toggle Facebook post preview">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                <span>${showLivePreview ? 'Hide preview' : 'Preview'}</span>
              </button>
            </div>
          </div>

          <textarea
            id="agp-caption-input"
            class="caption-input"
            placeholder="Write your listing caption, details, price, and contact number..."
          >${draftCaption}</textarea>

          <!-- Live Facebook Post Preview Card -->
          ${
            showLivePreview
              ? `
            <div class="fb-preview-card" id="agp-preview-card">
              <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; padding-bottom: 6px; border-bottom: 1px solid rgba(237, 237, 237, 0.08);">
                <div style="display: flex; align-items: center; gap: 8px;">
                  <div style="width: 30px; height: 30px; border-radius: 50%; background: #232325; border: 1px solid rgba(237,237,237,0.1); display: flex; align-items: center; justify-content: center; color: #a1a1a6;">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                  </div>
                  <div>
                    <div style="font-size: 12px; font-weight: 600; color: #ededed;">Your Facebook profile</div>
                    <div style="font-size: 10px; color: #85858b; display: flex; align-items: center; gap: 4px;">
                      <span>Just now</span>
                      <span>·</span>
                      <span>Public group</span>
                    </div>
                  </div>
                </div>
                <span style="font-size: 10px; font-weight: 500; background: #232325; color: #a1a1a6; border: 1px solid rgba(237, 237, 237, 0.08); padding: 2px 6px; border-radius: 4px;">Preview</span>
              </div>
              <div id="agp-preview-body" style="word-break: break-word;">
                ${renderPreviewCaptionHtml(draftCaption)}
              </div>
              ${
                draftPhotos.length > 0
                  ? `
                <div style="margin-top: 8px; border-radius: 8px; overflow: hidden; border: 1px solid rgba(237,237,237,0.08); background: #0f0f10; max-height: 120px; display: flex; align-items: center; justify-content: center;">
                  ${
                    isVideoMedia(draftPhotos[0])
                      ? `<video src="${draftPhotos[0]}#t=0.1" style="max-height: 120px; width: 100%; object-fit: cover;" muted></video>`
                      : `<img src="${draftPhotos[0]}" style="max-height: 120px; width: 100%; object-fit: cover;" alt="Preview" />`
                  }
                </div>
                `
                  : ''
              }
              <div style="display: flex; align-items: center; justify-content: space-around; margin-top: 8px; padding-top: 6px; border-top: 1px solid rgba(237, 237, 237, 0.08); font-size: 11px; color: #85858b; font-weight: 500;">
                <span style="display:inline-flex;align-items:center;gap:4px;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path></svg>Like</span>
                <span style="display:inline-flex;align-items:center;gap:4px;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>Comment</span>
                <span style="display:inline-flex;align-items:center;gap:4px;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="15 17 20 12 15 7"></polyline><path d="M4 18v-2a4 4 0 0 1 4-4h12"></path></svg>Share</span>
              </div>
            </div>
            `
              : ''
          }
        </div>

        <!-- Photos & Videos Section -->
        <div class="form-section">
          <div class="label-row">
            <label class="form-label">
              <span>Media (${mediaSummaryLabel} added)</span>
            </label>
            ${
              draftPhotos.length > 0
                ? `<button id="btn-clear-photos" class="action-link">Remove all</button>`
                : ''
            }
          </div>
          <input
            type="file"
            id="agp-file-input"
            accept="image/*,video/*,.mp4,.mov,.webm,.m4v,.mkv"
            multiple
            style="display: none;"
          />
          <div class="photos-container" id="agp-media-container">
            ${draftPhotos
              .map(
                (photo, idx) => {
                  const isVideo = isVideoMedia(photo);
                  return `
                  <div class="photo-thumb-wrapper ${isVideo ? 'is-video' : ''}" title="${isVideo ? 'Video' : 'Photo'} #${idx + 1}">
                    ${
                      isVideo
                        ? `
                        <video src="${photo}#t=0.1" class="photo-thumb-img photo-thumb-video" muted playsinline preload="metadata" onloadedmetadata="this.currentTime=0.1"></video>
                        <div class="media-video-overlay">
                          <span class="media-video-badge">Video</span>
                        </div>
                        `
                        : `
                        <img src="${photo}" class="photo-thumb-img" alt="Photo ${idx + 1}" />
                        `
                    }
                    <span class="media-index-pill">${String(idx + 1).padStart(2, '0')}</span>
                    <button class="photo-remove-btn" data-index="${idx}" title="Remove">
                      <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                  </div>
                `;
                }
              )
              .join('')}

            ${
              isUploadingMedia
                ? `
                <div class="media-uploading-card">
                  <div class="media-spinner"></div>
                  <span>Uploading</span>
                </div>
                `
                : ''
            }

            <button id="btn-trigger-upload" class="btn-add-photos" title="Add photos and videos">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
              <span style="font-weight: 500; color: #ededed;">Add media</span>
              <span style="font-size: 9px; color: #85858b;">Photos or video</span>
            </button>
          </div>
        </div>

        <!-- Options: Targeting & Delay -->
        <div class="options-grid">
          <div>
            <div class="form-label" style="margin-bottom: 4px;">Target groups</div>
            <select id="agp-select-target" class="select-box">
              <option value="0" ${targetGroupCount === 0 ? 'selected' : ''}>All found (${detectedGroupCount})</option>
              <option value="5" ${targetGroupCount === 5 ? 'selected' : ''}>Top 5 groups</option>
              <option value="10" ${targetGroupCount === 10 ? 'selected' : ''}>Top 10 groups</option>
              <option value="20" ${targetGroupCount === 20 ? 'selected' : ''}>Top 20 groups</option>
            </select>
          </div>
          <div>
            <div class="form-label" style="margin-bottom: 4px;">Pacing delay</div>
            <select id="agp-select-delay" class="select-box">
              <option value="0" ${pacingDelaySec === 0 ? 'selected' : ''}>0s delay (Immediate)</option>
              <option value="1" ${pacingDelaySec === 1 ? 'selected' : ''}>1s delay</option>
              <option value="3" ${pacingDelaySec === 3 ? 'selected' : ''}>3s delay</option>
              <option value="5" ${pacingDelaySec === 5 ? 'selected' : ''}>5s delay</option>
              <option value="10" ${pacingDelaySec === 10 ? 'selected' : ''}>10s delay</option>
            </select>
          </div>
        </div>

        <!-- Discovered Groups Accordion -->
        <div id="btn-toggle-groups" class="groups-preview-toggle">
          <span>Found on search page: <strong style="color: #ededed; font-weight: 600;">${detectedGroupCount}</strong> groups</span>
          <span>${isGroupsListExpanded ? 'Hide' : 'View list'}</span>
        </div>
        ${
          isGroupsListExpanded
            ? `
          <div class="groups-list-box">
            ${
              scannedCards.length > 0
                ? scannedCards
                    .map(
                      s => `
                  <div class="group-row">
                    <span style="max-width: 260px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${s.item.name}">
                      ${s.item.name}
                    </span>
                    <span class="group-badge" style="background: ${s.item.privacy === 'PUBLIC' ? 'rgba(76, 195, 138, 0.14)' : 'rgba(229, 160, 68, 0.14)'}; color: ${s.item.privacy === 'PUBLIC' ? '#4cc38a' : '#e5a044'};">
                      ${s.item.privacy === 'PUBLIC' ? 'Public' : 'Private'}
                    </span>
                  </div>
                `
                    )
                    .join('')
                : `<div style="text-align: center; color: #85858b; font-size: 11px; padding: 10px;">Scrolling page to detect group cards...</div>`
            }
          </div>
        `
            : ''
        }

        <!-- Progress Bar when running -->
        ${
          campaignState.isRunning || campaignState.total > 0
            ? `
          <div class="progress-container">
            <div class="progress-bar" style="width: ${percentCompleted}%;"></div>
          </div>
        `
            : ''
        }

        <!-- Status Message Box -->
        <div class="message-box">
          ${campaignState.message}
        </div>

        <!-- Action Buttons -->
        <div class="btn-row">
          ${
            !campaignState.isRunning && !isCampaignPaused
              ? `<button id="btn-start-campaign" class="btn btn-post-primary">
                   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 3 20 12 6 21 6 3"></polygon></svg>
                   <span>Start join and post (${targetGroupCount > 0 ? targetGroupCount : detectedGroupCount})</span>
                 </button>`
              : campaignState.isRunning
              ? `<button id="btn-pause-campaign" class="btn btn-pause">Pause</button>
                 <button id="btn-stop-campaign" class="btn btn-stop">Stop</button>`
              : `<button id="btn-resume-campaign" class="btn btn-post-primary">Resume</button>
                 <button id="btn-stop-campaign" class="btn btn-stop">Stop</button>`
          }
        </div>
        `
          : `
        <!-- ================= JOIN ONLY MODE ================= -->
        <div class="stats-grid">
          <div class="stat-item">
            <div class="stat-num" style="color: #60a5fa;">${detectedGroupCount}</div>
            <div class="stat-label">Found</div>
          </div>
          <div class="stat-item">
            <div class="stat-num" style="color: #4cc38a;">${state.joinedCount}</div>
            <div class="stat-label">Joined</div>
          </div>
          <div class="stat-item">
            <div class="stat-num" style="color: #e5a044;">${state.requestedCount}</div>
            <div class="stat-label">Pending</div>
          </div>
          <div class="stat-item">
            <div class="stat-num" style="color: #ededed;">${state.alreadyJoinedCount}</div>
            <div class="stat-label">Member</div>
          </div>
        </div>

        <div class="message-box">
          ${state.message || 'Ready to join discovered groups on this search page and save them to your directory.'}
        </div>

        <div class="btn-row">
          ${
            !isAutoJoinRunning && state.status !== 'PAUSED'
              ? `<button id="btn-start-join" class="btn btn-join-primary">
                   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 3 20 12 6 21 6 3"></polygon></svg>
                   <span>Auto-join all groups</span>
                 </button>`
              : isAutoJoinRunning
              ? `<button id="btn-pause-join" class="btn btn-pause">Pause</button>
                 <button id="btn-stop-join" class="btn btn-stop">Stop</button>`
              : `<button id="btn-resume-join" class="btn btn-join-primary">Resume</button>
                 <button id="btn-stop-join" class="btn btn-stop">Stop</button>`
          }
        </div>
        `
      }

      <!-- Footer Actions -->
      <div class="footer-actions">
        <button id="btn-save-search-groups" class="link-btn" style="color: #4cc38a;" title="Save discovered groups to My Groups list">Save found (${detectedGroupCount})</button>
        <button id="btn-view-groups" class="link-btn">View groups and queue</button>
      </div>
    </div>
  `;

  // Attach Event Listeners
  attachDockEventListeners(state, initialConfig);
}

/**
 * Attaches DOM events inside the shadow root.
 */
function attachDockEventListeners(state: AutoJoinState, initialConfig?: AutoJoinConfig) {
  if (!shadowRoot) return;

  // Window Controls
  shadowRoot.getElementById('agp-dock-close')?.addEventListener('click', () => {
    if (autoJoinContainer) {
      autoJoinContainer.remove();
      autoJoinContainer = null;
      shadowRoot = null;
    }
  });

  shadowRoot.getElementById('agp-dock-min')?.addEventListener('click', () => {
    isDockMinimized = true;
    updateDockContent(state, initialConfig);
  });

  shadowRoot.getElementById('btn-save-search-groups')?.addEventListener('click', async () => {
    const cards = scanPageForGroupCards();
    if (cards.length === 0) {
      showDockToast('⚠️ No groups detected yet. Scroll page briefly.');
      return;
    }
    try {
      const existing = await getGroups();
      const map = new Map(existing.map(g => [(g.groupId || g.id).toLowerCase(), g]));
      let added = 0;
      const now = Date.now();
      for (const c of cards) {
        const key = (c.item.groupId || c.item.id).toLowerCase();
        if (!map.has(key)) {
          const grp: Group = {
            id: `grp_${c.item.groupId.replace(/[^a-zA-Z0-9_-]/g, '') || generateId('g')}`,
            groupId: c.item.groupId,
            name: c.item.name,
            url: c.item.url,
            category: 'Search Result',
            privacy: c.item.privacy,
            enabled: true,
            selected: false,
            status: 'READY',
            postCount: 0,
            verified: true,
            source: 'facebook-ui',
            createdAt: now,
            updatedAt: now,
          };
          existing.unshift(grp);
          map.set(key, grp);
          added++;
        }
      }
      await setGroups(existing);
      if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
        chrome.runtime.sendMessage({
          type: 'AUTO_JOIN_SAVE_GROUPS',
          payload: { count: added, total: existing.length },
        });
      }
      showDockToast(`✅ Saved ${added} new groups (${existing.length} total in extension)!`);
    } catch (err) {
      console.warn('[AGP:SearchPoster] Save found groups error:', err);
      showDockToast('⚠️ Could not save groups right now.');
    }
  });

  shadowRoot.getElementById('btn-view-groups')?.addEventListener('click', () => {
    try {
      if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
        chrome.runtime.sendMessage({ type: 'OPEN_DASHBOARD' });
      }
    } catch (_) {}
  });

  // Tab Switchers
  shadowRoot.getElementById('tab-post')?.addEventListener('click', () => {
    activeTab = 'POST_AND_JOIN';
    updateDockContent(state, initialConfig);
  });

  shadowRoot.getElementById('tab-join')?.addEventListener('click', () => {
    activeTab = 'JOIN_ONLY';
    updateDockContent(state, initialConfig);
  });

  // Caption Input & Design Toolbar Listeners
  const captionEl = shadowRoot.getElementById('agp-caption-input') as HTMLTextAreaElement | null;
  if (captionEl) {
    captionEl.addEventListener('input', () => {
      draftCaption = captionEl.value;
      saveDraftToStorage();
      const countEl = shadowRoot?.querySelector('.char-count');
      if (countEl) countEl.textContent = `${draftCaption.length} chars`;
      const previewBody = shadowRoot?.getElementById('agp-preview-body');
      if (previewBody) previewBody.innerHTML = renderPreviewCaptionHtml(draftCaption);
    });

    captionEl.addEventListener('paste', (e: ClipboardEvent) => {
      const html = e.clipboardData?.getData('text/html');
      if (html && (/<(h[1-6]|b|strong|i|em|s|u|ul|ol|li|blockquote)[\s>]/i.test(html) || /data-lexical/i.test(html))) {
        e.preventDefault();
        const styled = htmlToStyledText(html);
        const start = captionEl.selectionStart;
        const end = captionEl.selectionEnd;
        const before = captionEl.value.substring(0, start);
        const after = captionEl.value.substring(end);
        draftCaption = before + styled + after;
        captionEl.value = draftCaption;
        saveDraftToStorage();
        captionEl.focus();
        captionEl.setSelectionRange(start + styled.length, start + styled.length);
        showDockToast('📋 Styled text pasted with full design!');
        const countEl = shadowRoot?.querySelector('.char-count');
        if (countEl) countEl.textContent = `${draftCaption.length} chars`;
        const previewBody = shadowRoot?.getElementById('agp-preview-body');
        if (previewBody) previewBody.innerHTML = renderPreviewCaptionHtml(draftCaption);
      }
    });
  }

  const applyTextTransform = (transformFn: (selected: string) => string, defaultEmptyText?: string) => {
    if (!captionEl) return;
    const start = captionEl.selectionStart;
    const end = captionEl.selectionEnd;
    if (start !== end) {
      const selected = captionEl.value.substring(start, end);
      const replaced = transformFn(selected);
      draftCaption = captionEl.value.substring(0, start) + replaced + captionEl.value.substring(end);
      captionEl.value = draftCaption;
      saveDraftToStorage();
      captionEl.focus();
      captionEl.setSelectionRange(start, start + replaced.length);
    } else if (defaultEmptyText !== undefined) {
      draftCaption = captionEl.value.substring(0, start) + defaultEmptyText + captionEl.value.substring(end);
      captionEl.value = draftCaption;
      saveDraftToStorage();
      captionEl.focus();
      const mid = start + Math.floor(defaultEmptyText.length / 2);
      captionEl.setSelectionRange(mid, mid);
    } else if (draftCaption.trim()) {
      draftCaption = transformFn(draftCaption);
      captionEl.value = draftCaption;
      saveDraftToStorage();
      captionEl.focus();
    }
    const countEl = shadowRoot?.querySelector('.char-count');
    if (countEl) countEl.textContent = `${draftCaption.length} chars`;
    const previewBody = shadowRoot?.getElementById('agp-preview-body');
    if (previewBody) previewBody.innerHTML = renderPreviewCaptionHtml(draftCaption);
  };

  shadowRoot.getElementById('tb-h1')?.addEventListener('click', () => {
    if (!captionEl) return;
    const start = captionEl.selectionStart;
    const end = captionEl.selectionEnd;
    if (start !== end) {
      applyTextTransform(txt => applyHeading(txt, 1));
    } else {
      const before = captionEl.value.substring(0, start);
      const after = captionEl.value.substring(end);
      const lastNl = before.lastIndexOf('\n');
      const nextNl = after.indexOf('\n');
      const lineStart = lastNl === -1 ? 0 : lastNl + 1;
      const lineEnd = nextNl === -1 ? captionEl.value.length : start + nextNl;
      const currentLine = captionEl.value.substring(lineStart, lineEnd);
      const headingLine = applyHeading(currentLine, 1);
      draftCaption = captionEl.value.substring(0, lineStart) + headingLine + captionEl.value.substring(lineEnd);
      captionEl.value = draftCaption;
      saveDraftToStorage();
      captionEl.focus();
    }
    showDockToast('Heading 1 applied');
    const countEl = shadowRoot?.querySelector('.char-count');
    if (countEl) countEl.textContent = `${draftCaption.length} chars`;
    const previewBody = shadowRoot?.getElementById('agp-preview-body');
    if (previewBody) previewBody.innerHTML = renderPreviewCaptionHtml(draftCaption);
  });

  shadowRoot.getElementById('tb-h2')?.addEventListener('click', () => {
    if (!captionEl) return;
    const start = captionEl.selectionStart;
    const end = captionEl.selectionEnd;
    if (start !== end) {
      applyTextTransform(txt => applyHeading(txt, 2));
    } else {
      const before = captionEl.value.substring(0, start);
      const after = captionEl.value.substring(end);
      const lastNl = before.lastIndexOf('\n');
      const nextNl = after.indexOf('\n');
      const lineStart = lastNl === -1 ? 0 : lastNl + 1;
      const lineEnd = nextNl === -1 ? captionEl.value.length : start + nextNl;
      const currentLine = captionEl.value.substring(lineStart, lineEnd);
      const headingLine = applyHeading(currentLine, 2);
      draftCaption = captionEl.value.substring(0, lineStart) + headingLine + captionEl.value.substring(lineEnd);
      captionEl.value = draftCaption;
      saveDraftToStorage();
      captionEl.focus();
    }
    showDockToast('Heading 2 applied');
    const countEl = shadowRoot?.querySelector('.char-count');
    if (countEl) countEl.textContent = `${draftCaption.length} chars`;
    const previewBody = shadowRoot?.getElementById('agp-preview-body');
    if (previewBody) previewBody.innerHTML = renderPreviewCaptionHtml(draftCaption);
  });

  shadowRoot.getElementById('tb-bold')?.addEventListener('click', () => {
    applyTextTransform(txt => applyBold(txt), '****');
    showDockToast('Bold applied');
  });

  shadowRoot.getElementById('tb-italic')?.addEventListener('click', () => {
    applyTextTransform(txt => applyItalic(txt), '**');
    showDockToast('Italic applied');
  });

  shadowRoot.getElementById('tb-strike')?.addEventListener('click', () => {
    applyTextTransform(txt => applyTextStyle(txt, 'strikethrough'));
    showDockToast('Strikethrough applied');
  });

  shadowRoot.getElementById('tb-bullets')?.addEventListener('click', () => {
    applyTextTransform(txt => applyBulletList(txt), '\n  • ');
    showDockToast('Bullet list applied');
  });

  shadowRoot.getElementById('tb-numbers')?.addEventListener('click', () => {
    applyTextTransform(txt => applyNumberedList(txt), '\n  1. ');
    showDockToast('Numbered list applied');
  });

  shadowRoot.getElementById('tb-quote')?.addEventListener('click', () => {
    applyTextTransform(txt => applyBlockquote(txt), '\n> ');
    showDockToast('Blockquote applied');
  });

  const styleSelect = shadowRoot.getElementById('tb-select-style') as HTMLSelectElement | null;
  styleSelect?.addEventListener('change', () => {
    if (styleSelect.value) {
      applyTextTransform(txt => applyTextStyle(txt, styleSelect.value as FontStyleType));
      showDockToast(`Applied ${styleSelect.value}`);
      styleSelect.value = '';
    }
  });

  shadowRoot.getElementById('tb-auto-design')?.addEventListener('click', () => {
    if (!draftCaption.trim()) {
      showDockToast('Type a caption first');
      return;
    }
    draftCaption = autoBeautifyCaption(draftCaption);
    if (captionEl) captionEl.value = draftCaption;
    saveDraftToStorage();
    showDockToast('Caption structured');
    const countEl = shadowRoot?.querySelector('.char-count');
    if (countEl) countEl.textContent = `${draftCaption.length} chars`;
    const previewBody = shadowRoot?.getElementById('agp-preview-body');
    if (previewBody) previewBody.innerHTML = renderPreviewCaptionHtml(draftCaption);
  });

  const salesSelect = shadowRoot.getElementById('tb-select-sales') as HTMLSelectElement | null;
  salesSelect?.addEventListener('change', () => {
    if (salesSelect.value && captionEl) {
      const snip = SALES_SNIPPETS.find(s => s.id === salesSelect.value);
      if (snip) {
        const contentToInsert = snip.content
          .replace('{price}', '১,৫০০ ৳')
          .replace('{location}', 'ঢাকা / সারা বাংলাদেশ')
          .replace('{contact_info}', 'ইনবক্স করুন / 017xxxxxxxx');
        const start = captionEl.selectionStart;
        const end = captionEl.selectionEnd;
        const before = captionEl.value.substring(0, start);
        const after = captionEl.value.substring(end);
        const sepBefore = before.length === 0 || before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n';
        const next = before + sepBefore + contentToInsert + '\n' + after;
        draftCaption = next;
        captionEl.value = draftCaption;
        saveDraftToStorage();
        showDockToast(`Inserted ${snip.name}`);
        captionEl.focus();
        captionEl.setSelectionRange(start + sepBefore.length + contentToInsert.length + 1, start + sepBefore.length + contentToInsert.length + 1);
        const countEl = shadowRoot?.querySelector('.char-count');
        if (countEl) countEl.textContent = `${draftCaption.length} chars`;
        const previewBody = shadowRoot?.getElementById('agp-preview-body');
        if (previewBody) previewBody.innerHTML = renderPreviewCaptionHtml(draftCaption);
      }
      salesSelect.value = '';
    }
  });

  const borderSelect = shadowRoot.getElementById('tb-select-borders') as HTMLSelectElement | null;
  borderSelect?.addEventListener('change', () => {
    if (borderSelect.value && captionEl) {
      const dividerText = borderSelect.value;
      const start = captionEl.selectionStart;
      const end = captionEl.selectionEnd;
      const before = captionEl.value.substring(0, start);
      const after = captionEl.value.substring(end);
      const sepBefore = before.length === 0 || before.endsWith('\n') ? '' : '\n';
      const sepAfter = after.startsWith('\n') ? '' : '\n';
      draftCaption = before + sepBefore + dividerText + sepAfter + after;
      captionEl.value = draftCaption;
      saveDraftToStorage();
      showDockToast('Divider inserted');
      captionEl.focus();
      captionEl.setSelectionRange(start + sepBefore.length + dividerText.length + sepAfter.length, start + sepBefore.length + dividerText.length + sepAfter.length);
      const countEl = shadowRoot?.querySelector('.char-count');
      if (countEl) countEl.textContent = `${draftCaption.length} chars`;
      const previewBody = shadowRoot?.getElementById('agp-preview-body');
      if (previewBody) previewBody.innerHTML = renderPreviewCaptionHtml(draftCaption);
      borderSelect.value = '';
    }
  });

  shadowRoot.getElementById('tb-btn-preview')?.addEventListener('click', () => {
    showLivePreview = !showLivePreview;
    updateDockContent(state, initialConfig);
  });

  shadowRoot.getElementById('btn-clear-caption')?.addEventListener('click', () => {
    draftCaption = '';
    saveDraftToStorage();
    updateDockContent(state, initialConfig);
  });

  // Photo & Video Upload Trigger & File Input
  const fileInput = shadowRoot.getElementById('agp-file-input') as HTMLInputElement | null;
  shadowRoot.getElementById('btn-trigger-upload')?.addEventListener('click', () => {
    fileInput?.click();
  });

  if (fileInput) {
    fileInput.addEventListener('change', async () => {
      if (fileInput.files && fileInput.files.length > 0) {
        isUploadingMedia = true;
        updateDockContent(state, initialConfig);

        const filesArr = Array.from(fileInput.files);
        const newUrls: string[] = [];
        for (const file of filesArr) {
          try {
            const dataUrl = await fileToDataUrl(file);
            if (dataUrl) {
              newUrls.push(dataUrl);
            }
          } catch (err) {
            console.warn('[AGP:SearchPoster] File convert error:', err);
          }
        }
        draftPhotos = [...draftPhotos, ...newUrls];
        await saveDraftToStorage();
        isUploadingMedia = false;
        fileInput.value = '';
        updateDockContent(state, initialConfig);
      }
    });
  }

  // Drag-and-drop Photos & Videos directly onto container
  const mediaContainer = shadowRoot.getElementById('agp-media-container');
  if (mediaContainer) {
    mediaContainer.addEventListener('dragover', (e) => {
      e.preventDefault();
      mediaContainer.classList.add('drag-over');
    });
    mediaContainer.addEventListener('dragleave', (e) => {
      e.preventDefault();
      mediaContainer.classList.remove('drag-over');
    });
    mediaContainer.addEventListener('drop', async (e) => {
      e.preventDefault();
      mediaContainer.classList.remove('drag-over');
      if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
        isUploadingMedia = true;
        updateDockContent(state, initialConfig);

        const filesArr = Array.from(e.dataTransfer.files);
        const newUrls: string[] = [];
        for (const file of filesArr) {
          try {
            const dataUrl = await fileToDataUrl(file);
            if (dataUrl) {
              newUrls.push(dataUrl);
            }
          } catch (err) {
            console.warn('[AGP:SearchPoster] Drag drop convert error:', err);
          }
        }
        draftPhotos = [...draftPhotos, ...newUrls];
        await saveDraftToStorage();
        isUploadingMedia = false;
        updateDockContent(state, initialConfig);
      }
    });
  }

  // Remove individual photo/video
  shadowRoot.querySelectorAll('.photo-remove-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const idxStr = (btn as HTMLElement).getAttribute('data-index');
      if (idxStr !== null) {
        const idx = parseInt(idxStr, 10);
        if (!isNaN(idx) && idx >= 0 && idx < draftPhotos.length) {
          draftPhotos.splice(idx, 1);
          saveDraftToStorage();
          updateDockContent(state, initialConfig);
        }
      }
    });
  });

  shadowRoot.getElementById('btn-clear-photos')?.addEventListener('click', () => {
    draftPhotos = [];
    saveDraftToStorage();
    updateDockContent(state, initialConfig);
  });

  // Targeting & Delay Selectors
  const targetSelect = shadowRoot.getElementById('agp-select-target') as HTMLSelectElement | null;
  if (targetSelect) {
    targetSelect.addEventListener('change', () => {
      targetGroupCount = parseInt(targetSelect.value, 10) || 0;
      saveDraftToStorage();
      updateDockContent(state, initialConfig);
    });
  }

  const delaySelect = shadowRoot.getElementById('agp-select-delay') as HTMLSelectElement | null;
  if (delaySelect) {
    delaySelect.addEventListener('change', () => {
      pacingDelaySec = parseInt(delaySelect.value, 10) || 0;
      saveDraftToStorage();
    });
  }

  // Toggle Groups Preview Accordion
  shadowRoot.getElementById('btn-toggle-groups')?.addEventListener('click', () => {
    isGroupsListExpanded = !isGroupsListExpanded;
    updateDockContent(state, initialConfig);
  });

  // Campaign Buttons
  shadowRoot.getElementById('btn-start-campaign')?.addEventListener('click', () => {
    launchPostCampaign(state, initialConfig);
  });

  shadowRoot.getElementById('btn-pause-campaign')?.addEventListener('click', () => {
    try {
      if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
        chrome.runtime.sendMessage({ type: 'PAUSE_QUEUE' });
        campaignState.isPaused = true;
        campaignState.status = 'PAUSED';
        campaignState.message = 'Posting campaign paused.';
        updateDockContent(state, initialConfig);
      }
    } catch (_) {}
  });

  shadowRoot.getElementById('btn-resume-campaign')?.addEventListener('click', () => {
    try {
      if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
        chrome.runtime.sendMessage({ type: 'RESUME_QUEUE' });
        campaignState.isPaused = false;
        campaignState.status = 'RUNNING';
        campaignState.message = 'Resuming campaign...';
        updateDockContent(state, initialConfig);
      }
    } catch (_) {}
  });

  shadowRoot.getElementById('btn-stop-campaign')?.addEventListener('click', () => {
    try {
      if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
        chrome.runtime.sendMessage({ type: 'STOP_QUEUE' });
        campaignState.isRunning = false;
        campaignState.isPaused = false;
        campaignState.status = 'IDLE';
        campaignState.message = 'Campaign stopped.';
        if (campaignPollTimer) {
          clearInterval(campaignPollTimer);
          campaignPollTimer = null;
        }
        updateDockContent(state, initialConfig);
      }
    } catch (_) {}
  });

  // Auto-Join Mode Buttons
  shadowRoot.getElementById('btn-start-join')?.addEventListener('click', () => {
    const ctrl = AutoJoinerController.getInstance();
    ctrl.start(initialConfig || {
      searchUrl: window.location.href,
      delaySec: 0,
      maxGroups: 0,
      autoAnswerQuestions: true,
      defaultAnswer: 'Yes, I agree to the group rules and guidelines.',
      saveToGroups: true,
    });
  });

  shadowRoot.getElementById('btn-pause-join')?.addEventListener('click', () => {
    AutoJoinerController.getInstance().pause();
  });

  shadowRoot.getElementById('btn-resume-join')?.addEventListener('click', () => {
    AutoJoinerController.getInstance().resume();
  });

  shadowRoot.getElementById('btn-stop-join')?.addEventListener('click', () => {
    AutoJoinerController.getInstance().stop();
  });
}

/**
 * Orchestrates scanning groups, saving post & groups, and initiating background queue execution.
 */
async function launchPostCampaign(state: AutoJoinState, initialConfig?: AutoJoinConfig) {
  // Validate input
  if (!draftCaption.trim() && draftPhotos.length === 0) {
    campaignState.message = 'Add a caption, photo, or video before starting.';
    updateDockContent(state, initialConfig);
    return;
  }

  // Fast scan
  let scanned = scanPageForGroupCards();
  const targetDesired = targetGroupCount > 0 ? targetGroupCount : (scanned.length || 10);
  let scrollAttempts = 0;

  while (scanned.length < targetDesired && scrollAttempts < 3) {
    scrollAttempts++;
    campaignState.status = 'SCANNING';
    campaignState.message = `Scanning search results (${scanned.length}/${targetDesired} groups)...`;
    updateDockContent(state, initialConfig);
    window.scrollBy({ top: 1000, behavior: 'smooth' });
    await new Promise(r => setTimeout(r, 400));
    scanned = scanPageForGroupCards();
  }

  if (scanned.length === 0) {
    campaignState.status = 'ERROR';
    campaignState.message = 'No Facebook groups detected. Scroll the page or check the search link.';
    updateDockContent(state, initialConfig);
    return;
  }

  const targetCards = targetGroupCount > 0 ? scanned.slice(0, targetGroupCount) : scanned;

  // 1. Build lean target groups in memory (super fast, no blocking storage overhead!)
  const targetGroups: Group[] = [];
  const groupIds: string[] = [];

  for (const s of targetCards) {
    const slugOrId = s.item.groupId || s.item.id;
    const cleanUrl = s.item.url || `https://www.facebook.com/groups/${encodeURIComponent(slugOrId)}/`;
    const grp: Group = {
      id: slugOrId,
      groupId: slugOrId,
      name: s.item.name || 'Facebook Group',
      url: cleanUrl,
      category: 'Search Result',
      privacy: s.item.privacy,
      enabled: true,
      selected: true,
      status: 'READY',
      postCount: 0,
      verified: true,
      source: 'facebook-ui',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    targetGroups.push(grp);
    groupIds.push(grp.id);
  }

  // 2. Prepare post object
  const postId = `search_post_${Date.now()}`;
  const newPost: Post = {
    id: postId,
    title: draftCaption.slice(0, 40) || 'Product Post',
    productName: draftCaption.slice(0, 30) || 'Product',
    caption: draftCaption,
    description: draftCaption,
    images: draftPhotos,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  // 3. IMMEDIATELY switch UI to RUNNING in 0 milliseconds!
  campaignState.isRunning = true;
  campaignState.isPaused = false;
  campaignState.status = 'RUNNING';
  campaignState.total = groupIds.length;
  campaignState.completed = 0;
  campaignState.failed = 0;
  campaignState.skipped = 0;
  campaignState.message = `Queue started: visiting and posting to ${groupIds.length} groups`;
  updateDockContent(state, initialConfig);
  startCampaignPolling();

  // 4. Send lean, instant payload to background service worker immediately
  try {
    if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
      chrome.runtime.sendMessage(
        {
          type: 'CREATE_AND_START_QUEUE',
          payload: {
            groupIds,
            postId,
            delaySec: pacingDelaySec,
            groups: targetGroups, // Lightweight target groups only
            post: newPost,
          },
        },
        (resp) => {
          if (resp?.success) {
            console.log('[AGP:SearchPoster] Campaign successfully queued & running.');
          } else {
            console.warn('[AGP:SearchPoster] Queue start error:', resp?.error);
            campaignState.status = 'ERROR';
            campaignState.isRunning = false;
            campaignState.message = `Failed to start: ${resp?.error || 'Unknown error'}`;
            updateDockContent(state, initialConfig);
          }
        }
      );
    }
  } catch (err) {
    console.error('[AGP:SearchPoster] Error starting campaign:', err);
    campaignState.status = 'ERROR';
    campaignState.isRunning = false;
    campaignState.message = `Error starting campaign: ${String(err)}`;
    updateDockContent(state, initialConfig);
  }

  // 5. Asynchronously persist to database in background without blocking execution
  (async () => {
    try {
      const existing = await getGroups();
      const existingMap = new Map(existing.map(g => [g.groupId ? g.groupId.toLowerCase() : g.id.toLowerCase(), g]));
      const toSave: Group[] = [];
      for (const tg of targetGroups) {
        const key = tg.groupId ? tg.groupId.toLowerCase() : tg.id.toLowerCase();
        if (!existingMap.has(key)) {
          toSave.push(tg);
          existingMap.set(key, tg);
        }
      }
      if (toSave.length > 0) {
        await setGroups([...existing, ...toSave]);
      }
      const existingPosts = await getPosts();
      await setPosts([newPost, ...existingPosts.filter(p => p.id !== postId)]);
    } catch (saveErr) {
      console.warn('[AGP:SearchPoster] Background group persistence warning:', saveErr);
    }
  })();
}
