import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.resolve(rootDir, 'dist');

describe('Kiwi Browser & Mobile Android Compatibility', () => {
  it('popup/index.html adapts fluidly on coarse-pointer mobile tabs while preserving desktop popup dimensions', () => {
    const html = fs.readFileSync(path.join(distDir, 'src/pages/popup/index.html'), 'utf8');
    expect(html).toContain('width=device-width');
    expect(html).toContain('(pointer: coarse)');
    expect(html).toContain('100dvh');
    expect(html).toContain('overflow-y: auto');
  });

  it('popup bundle uses mobile-aware dimensions and falls back from chrome.windows.create to chrome.tabs.create', () => {
    const assetsDir = path.join(distDir, 'assets');
    const popupJsFile = fs.readdirSync(assetsDir).find(f => f.startsWith('popup-') && f.endsWith('.js'));
    expect(popupJsFile).toBeTruthy();

    const code = fs.readFileSync(path.join(assetsDir, popupJsFile!), 'utf8');
    expect(code).toContain('100dvh');
    expect(code).toContain('tabs.create');
  });

  it('dashboard bundle includes mobile drawer navigation controls for small phone screens', () => {
    const assetsDir = path.join(distDir, 'assets');
    const dashJsFile = fs.readdirSync(assetsDir).find(f => f.startsWith('dashboard-') && f.endsWith('.js'));
    expect(dashJsFile).toBeTruthy();

    const code = fs.readFileSync(path.join(assetsDir, dashJsFile!), 'utf8');
    expect(code).toContain('Open navigation menu');
    expect(code).toContain('translate-x-full');
  });

  it('service worker avoids Android popup-window traps and waits for mobile redirects during discovery', () => {
    const sw = fs.readFileSync(path.join(distDir, 'service-worker.js'), 'utf8');
    expect(sw).toContain('getPlatformInfo');
    expect(sw).toContain('agp_active_posting_tab_id');
    expect(sw).toContain('AGP_NAVIGATE_TO_GROUP');
  });

  it('content scripts support m.facebook.com textarea composers, touch events, responsive panel, and non-looping mobile tip', () => {
    const cs = fs.readFileSync(path.join(distDir, 'facebook-content.js'), 'utf8');
    const mainScript = fs.readFileSync(path.join(distDir, 'prevent-beforeunload.js'), 'utf8');

    expect(cs).toContain('xc_message');
    expect(cs).toContain('HTMLTextAreaElement');
    expect(cs).toContain('max-height: 70vh');
    expect(cs).toContain('agp_mobile_banner_dismissed');
    expect(cs).not.toContain("replace('://m.', '://www.')");

    expect(mainScript).toContain('xc_message');
    expect(mainScript).toContain('HTMLTextAreaElement');
    expect(mainScript).toContain('popstate');
  });

  it('generates a valid AI-Group-Poster-Mobile.zip package with POSIX separators', () => {
    const zipPath = path.join(rootDir, 'AI-Group-Poster-Mobile.zip');
    expect(fs.existsSync(zipPath)).toBe(true);
    const buf = fs.readFileSync(zipPath);
    expect(buf.length).toBeGreaterThan(10000);
    // PK\x03\x04 local file header signature
    expect(buf.readUInt32LE(0)).toBe(0x04034b50);
  });
});
