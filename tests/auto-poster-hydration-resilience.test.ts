import { describe, it, expect, vi } from 'vitest';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { recordItemsPostedBatch } from '../src/services/queue/queue-engine';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const srcDir = path.resolve(rootDir, 'src');

describe('Auto-Poster Slow-Load & Hydration Resilience', () => {
  it('service worker waits for tab ready on navigation to prevent premature execution', () => {
    const swCode = fs.readFileSync(path.join(srcDir, 'background/service-worker.ts'), 'utf8');
    expect(swCode).toContain('await waitForTabReady(tabId, 12000);');
    expect(swCode).toContain('isOurTab = Boolean');
  });

  it('service worker guarantees dedicated automation tab is always recognized as a group match', () => {
    const swCode = fs.readFileSync(path.join(srcDir, 'background/service-worker.ts'), 'utf8');
    expect(swCode).toContain('if (isOurTab) {');
    expect(swCode).toContain('isGroupMatch = true;');
  });

  it('facebook content script includes adaptive page hydration waiting before making skip decisions', () => {
    const contentCode = fs.readFileSync(path.join(srcDir, 'content/facebook-content.ts'), 'utf8');
    expect(contentCode).toContain('waitForFacebookGroupSettled');
    expect(contentCode).toContain('await waitForFacebookGroupSettled(15000);');
  });

  it('isFacebookPageUnavailable protects against false positives when group containers are present', () => {
    const contentCode = fs.readFileSync(path.join(srcDir, 'content/facebook-content.ts'), 'utf8');
    expect(contentCode).toContain('hasGroupFeedOrHeader');
    expect(contentCode).toContain('if (hasGroupFeedOrHeader) return false;');
    expect(contentCode).not.toContain('[role="main"] a[href="/"][role="button"]');
  });

  it('openComposerModal features resilient extended polling with virtualized feed nudges for slow mobile/3G', () => {
    const contentCode = fs.readFileSync(path.join(srcDir, 'content/facebook-content.ts'), 'utf8');
    expect(contentCode).toContain('Date.now() - triggerStart < 12000');
    expect(contentCode).toContain('scrollNudge % 12 === 0');
  });

  it('startAutoPostingCountdown and runAutomatedPostingRoutine tolerate vanity URL redirection', () => {
    const contentCode = fs.readFileSync(path.join(srcDir, 'content/facebook-content.ts'), 'utf8');
    expect(contentCode).toContain('isStillInGroups');
    expect(contentCode).toContain("window.location.href.toLowerCase().includes('/groups/')");
    // Ensure instant 10ms/20ms premature auto-skips are gone
    expect(contentCode).not.toContain("autoSkipCurrentGroup('Group unavailable on Facebook');\n    }, 10);");
    expect(contentCode).not.toContain("autoSkipCurrentGroup('Wrong group URL detected');\n      }\n    }, 20);");
  });

  it('service worker features unbroken watchdog engine with tab removal and stall auto-recovery', () => {
    const swCode = fs.readFileSync(path.join(srcDir, 'background/service-worker.ts'), 'utf8');
    expect(swCode).toContain('runQueueWatchdogCheck');
    expect(swCode).toContain('timeInProgress > 75000');
    expect(swCode).toContain('Tab removed during active queue');
    expect(swCode).toContain('AGP_QUEUE_KEEPALIVE');
  });

  it('content script includes guaranteed message delivery retry loop and persistent keepalive port', () => {
    const contentCode = fs.readFileSync(path.join(srcDir, 'content/facebook-content.ts'), 'utf8');
    expect(contentCode).toContain('sendGuaranteedQueueMessage');
    expect(contentCode).toContain("sendGuaranteedQueueMessage('MARK_AS_POSTED'");
    expect(contentCode).toContain("sendGuaranteedQueueMessage('SKIP_CURRENT_ITEM'");
    expect(contentCode).toContain('AGP_QUEUE_KEEPALIVE');
  });

  it('prevents 30-40 group queue hangs via single-flight serialization, tab recycling, and lock resets', () => {
    const swCode = fs.readFileSync(path.join(srcDir, 'background/service-worker.ts'), 'utf8');
    const contentCode = fs.readFileSync(path.join(srcDir, 'content/facebook-content.ts'), 'utf8');
    const mainCode = fs.readFileSync(path.join(srcDir, 'content/prevent-beforeunload.ts'), 'utf8');

    expect(swCode).toContain('queueAdvancePromise');
    expect(swCode).toContain('tabNavigationCount');
    expect(swCode).toContain('forceTabRecycleNext');
    expect(swCode).toContain('recordItemsPostedBatch');
    expect(swCode).not.toContain("action.setPopup({ popup: '' })");

    expect(contentCode).toContain('currentExecutionEpoch++');
    expect(contentCode).toContain('finally {\n    if (myEpoch === currentExecutionEpoch) {\n      isAutoPosting = false;');
    expect(contentCode).toContain('AGP_ARM_SUPPRESS_FILE_PICKER');
    expect(contentCode).not.toContain("div[role=\"button\"][data-sigil*=\"touchable\"]");
    expect(mainCode).toContain('AGP_ARM_SUPPRESS_FILE_PICKER');
  });

  it('keeps desktop posting isolated inside its dedicated separate window without leaking into user main browser', () => {
    const swCode = fs.readFileSync(path.join(srcDir, 'background/service-worker.ts'), 'utf8');
    const popupCode = fs.readFileSync(path.join(srcDir, 'pages/popup/PopupApp.tsx'), 'utf8');

    expect(swCode).toContain('recyclingWindowIds');
    expect(swCode).toContain("existingWinType === 'normal'");
    expect(swCode).toContain('belongsToDedicatedWin');
    expect(swCode).toContain('if (!tabId && (mobileMode || !chrome.windows?.create))');
    expect(swCode).toContain('if (recyclingWindowIds.has(windowId)) {\n      return;\n    }');
    expect(popupCode).toContain('if (!nextTabId && (isMobileUa || !chrome.windows?.create) && chrome.tabs?.create)');
  });

  it('detects Facebook admin-approval confirmation toasts and extends grace wait instead of false-skipping in-flight posts', () => {
    const contentCode = fs.readFileSync(path.join(srcDir, 'content/facebook-content.ts'), 'utf8');

    expect(contentCode).toContain('detectPostSubmissionConfirmationToast');
    expect(contentCode).toContain('thanks for your post');
    expect(contentCode).toContain('submitted to group admins');
    expect(contentCode).toContain('containerHasPostSubmitButton(parentContainer)');
    expect(contentCode).toContain('Waiting for Facebook to finish submitting...');
  });

  it('prevents 0-group sync failures via async event-driven discovery, hydration wait, and auto content script re-injection', () => {
    const swCode = fs.readFileSync(path.join(srcDir, 'background/service-worker.ts'), 'utf8');
    const contentCode = fs.readFileSync(path.join(srcDir, 'content/facebook-content.ts'), 'utf8');
    const autoJoinUiCode = fs.readFileSync(path.join(srcDir, 'services/facebook/auto-joiner-ui.ts'), 'utf8');
    const adapterCode = fs.readFileSync(path.join(srcDir, 'services/facebook/selectors/selector-adapter.ts'), 'utf8');

    expect(swCode).toContain('ensureTabHasContentScript');
    expect(swCode).toContain('injectContentScriptsIntoOpenFacebookTabs');
    expect(swCode).toContain('GROUP_DISCOVERY_FINISHED');
    expect(swCode).toContain('ENSURE_FB_CONTENT_SCRIPT');

    expect(contentCode).toContain('waitForJoinsHydration');
    expect(contentCode).toContain('decodeUnicodeJsonEscapes');
    expect(contentCode).toContain('AGP_ENSURE_SEARCH_DOCK');
    expect(contentCode).toContain('asyncMode');

    expect(autoJoinUiCode).toContain('btn-save-search-groups');
    expect(adapterCode).toContain('distinctGroupPaths.size <= 1');
  });

  it('recordItemsPostedBatch atomically marks primary and cross-posted items in a single batch', async () => {
    const store: Record<string, any> = {
      agp_queue: [
        {
          id: 'q1',
          groupId: 'g1',
          groupName: 'Group One',
          groupUrl: 'https://www.facebook.com/groups/g1/',
          postId: 'p1',
          postTitle: 'Promo',
          status: 'IN_PROGRESS',
          attemptCount: 1,
          createdAt: 1,
          updatedAt: 1,
        },
        {
          id: 'q2',
          groupId: 'g2',
          groupName: 'Group Two',
          groupUrl: 'https://www.facebook.com/groups/g2/',
          postId: 'p1',
          postTitle: 'Promo',
          status: 'READY',
          attemptCount: 0,
          createdAt: 1,
          updatedAt: 1,
        },
        {
          id: 'q3',
          groupId: 'g3',
          groupName: 'Group Three',
          groupUrl: 'https://www.facebook.com/groups/g3/',
          postId: 'p1',
          postTitle: 'Promo',
          status: 'READY',
          attemptCount: 0,
          createdAt: 1,
          updatedAt: 1,
        },
      ],
      agp_groups: [
        { id: 'g1', name: 'Group One', url: 'https://www.facebook.com/groups/g1/', postCount: 0, createdAt: 1, updatedAt: 1 },
        { id: 'g2', name: 'Group Two', url: 'https://www.facebook.com/groups/g2/', postCount: 2, createdAt: 1, updatedAt: 1 },
        { id: 'g3', name: 'Group Three', url: 'https://www.facebook.com/groups/g3/', postCount: 0, createdAt: 1, updatedAt: 1 },
      ],
      agp_history: [],
    };

    const prevChrome = (globalThis as any).chrome;
    (globalThis as any).chrome = {
      runtime: { lastError: undefined },
      storage: {
        local: {
          get: vi.fn((keys: string[] | string, cb: (res: any) => void) => {
            const list = Array.isArray(keys) ? keys : [keys];
            const out: Record<string, any> = {};
            list.forEach(k => { out[k] = store[k]; });
            cb(out);
          }),
          set: vi.fn((items: Record<string, any>, cb?: () => void) => {
            Object.assign(store, items);
            if (cb) cb();
          }),
        },
      },
    };

    try {
      const updatedItems = await recordItemsPostedBatch(['q1', 'q2'], 'Batch posted');
      expect(updatedItems.length).toBe(2);
      expect(updatedItems.find(i => i.id === 'q1')?.status).toBe('POSTED');
      expect(updatedItems.find(i => i.id === 'q2')?.status).toBe('POSTED');
      expect(store.agp_queue.find((i: any) => i.id === 'q3')?.status).toBe('READY');
      expect(store.agp_groups.find((g: any) => g.id === 'g1')?.postCount).toBe(1);
      expect(store.agp_groups.find((g: any) => g.id === 'g2')?.postCount).toBe(3);
      expect(store.agp_history.length).toBe(2);
    } finally {
      (globalThis as any).chrome = prevChrome;
    }
  });
});
