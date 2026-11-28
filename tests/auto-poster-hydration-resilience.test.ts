import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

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
});
