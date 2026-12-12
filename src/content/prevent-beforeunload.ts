/**
 * AGP: Leave-Site Confirmation Prompt Suppressor & Main-World Caption Injector
 *
 * Runs in the MAIN world at `document_start` on facebook.com.
 * Safely stops the browser's native "Leave site? Changes you made may not be saved."
 * prompt, and provides high-fidelity native Lexical caption injection preserving
 * exact caption design, line breaks, blank spacer lines, emojis, and Bengali text.
 */

import { convertToRichHtml, deduplicateRepeatedCaption } from '../utils/text-styler';

(function () {
  'use strict';

  if ((window as any).__agpMainWorldInitialized) return;
  (window as any).__agpMainWorldInitialized = true;

  // Suppress native OS file picker dialog briefly when automation clicks Photo/Video to reveal <input type="file">
  try {
    let suppressFilePickerUntil = 0;
    const origInputClick = HTMLInputElement.prototype.click;
    HTMLInputElement.prototype.click = function (...args: any[]) {
      if (
        this &&
        this.type === 'file' &&
        Date.now() < suppressFilePickerUntil
      ) {
        suppressFilePickerUntil = 0;
        return;
      }
      return origInputClick.apply(this, args as any);
    };

    window.addEventListener('message', function (e) {
      if (e.source !== window || !e.data) return;
      if (e.data.type === 'AGP_ARM_SUPPRESS_FILE_PICKER') {
        const duration = typeof e.data.durationMs === 'number' ? Math.min(3000, Math.max(200, e.data.durationMs)) : 1500;
        suppressFilePickerUntil = Date.now() + duration;
      } else if (e.data.type === 'AGP_DISARM_SUPPRESS_FILE_PICKER') {
        suppressFilePickerUntil = 0;
      }
    });
  } catch (_) {}

  // 1. High-priority capture-phase listener at window level.
  try {
    window.addEventListener(
      'beforeunload',
      function (e) {
        if (e) {
          e.stopImmediatePropagation();
          e.stopPropagation();
          try {
            e.returnValue = '';
          } catch (_) {}
        }
      },
      true // capture phase
    );
  } catch (_) {}

  // 2. Suppress window.onbeforeunload setter so Facebook cannot register a beforeunload handler via property
  try {
    Object.defineProperty(window, 'onbeforeunload', {
      configurable: true,
      enumerable: true,
      get: function () {
        return null;
      },
      set: function () {
        // Discard
      },
    });
  } catch (_) {
    try {
      window.onbeforeunload = null;
    } catch (_) {}
  }

  // 2b. High-performance Main World GraphQL Interceptor for instantaneous group sync
  try {
    const origFetch = window.fetch;
    window.fetch = async function (...args: any[]) {
      const resp = await origFetch.apply(this, args as any);
      try {
        const url = typeof args[0] === 'string' ? args[0] : (args[0] && args[0].url) || '';
        const pathname = window.location.pathname || '';
        const isGroupOrSearchPage = pathname.includes('/groups') || pathname.includes('/search');
        if (isGroupOrSearchPage && (url.includes('/api/graphql') || url.includes('graphql'))) {
          const clone = resp.clone();
          clone.text().then(text => {
            if (text.includes('Group') && (text.includes('/groups/') || text.includes('__typename":"Group"'))) {
              const decodeUnicode = (s: string) => {
                try {
                  return s
                    .replace(/\\u([\dA-Fa-f]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
                    .replace(/\\\//g, '/');
                } catch {
                  return s;
                }
              };
              const groups: Array<{ name: string; id: string }> = [];
              const patterns = [
                /"__typename"\s*:\s*"Group"[\s\S]{0,450}?"id"\s*:\s*"(\d+)"[\s\S]{0,450}?"name"\s*:\s*"([^"\\]*(?:\\.[^"\\]*)*)"/g,
                /"__typename"\s*:\s*"Group"[\s\S]{0,450}?"name"\s*:\s*"([^"\\]*(?:\\.[^"\\]*)*)"[\s\S]{0,450}?"id"\s*:\s*"(\d+)"/g,
                /"node"\s*:\s*\{[\s\S]{0,160}?"__typename"\s*:\s*"Group"[\s\S]{0,450}?"id"\s*:\s*"(\d+)"[\s\S]{0,450}?"name"\s*:\s*"([^"\\]*(?:\\.[^"\\]*)*)"/g,
              ];
              for (const regex of patterns) {
                let m: RegExpExecArray | null;
                while ((m = regex.exec(text)) !== null) {
                  const gId = /^\d+$/.test(m[1]) ? m[1] : m[2];
                  const rawName = /^\d+$/.test(m[1]) ? m[2] : m[1];
                  const decoded = decodeUnicode((rawName || '').trim());
                  if (gId && decoded.length >= 2) {
                    groups.push({ id: gId, name: decoded });
                  }
                }
              }
              if (groups.length > 0) {
                window.postMessage({
                  type: 'AGP_MAIN_GRAPHQL_GROUPS',
                  groups,
                }, '*');
              }
            }
          }).catch(() => {});
        }
      } catch (_) {}
      return resp;
    };
  } catch (_) {}

  // 2c. Instant 0ms SPA URL change interceptor
  try {
    const notifyUrlChange = () => {
      window.postMessage({
        type: 'AGP_MAIN_URL_CHANGED',
        url: window.location.href,
      }, '*');
    };
    const origPushState = history.pushState;
    history.pushState = function (...args: any[]) {
      const ret = origPushState.apply(this, args as any);
      notifyUrlChange();
      return ret;
    };
    const origReplaceState = history.replaceState;
    history.replaceState = function (...args: any[]) {
      const ret = origReplaceState.apply(this, args as any);
      notifyUrlChange();
      return ret;
    };
    window.addEventListener('popstate', notifyUrlChange);
    window.addEventListener('hashchange', notifyUrlChange);
  } catch (_) {}

  // 3. High-Fidelity Main World Caption Injector for Facebook's Lexical Editor
  // Runs in MAIN world with direct DOM and React privileges to preserve exact caption formatting:
  // - Preserves all newlines, blank lines, indentation, emojis, and Bengali/English text
  // - Generates rich multi-line HTML (<p> and <p><br></p>) for Lexical's native HTML parser
  // - Dispatches native ClipboardEvent with DataTransfer
  // - Protects against duplicate injection (never fires paste + beforeinput simultaneously)
  // - Falls back to non-collapsing line-by-line keystroke simulation (\u00A0 on blank lines)
  try {
    window.addEventListener('message', async function (e) {
      if (e.source !== window || !e.data || e.data.type !== 'AGP_MAIN_INJECT_CAPTION') return;
      const { caption: rawCaption, messageId } = e.data;
      if (typeof rawCaption !== 'string') return;

      // Ensure any double-pasted or repeated text is cleaned immediately
      const caption = deduplicateRepeatedCaption(rawCaption);
      const lines = caption.split('\n');

      try {
        const editorSelectors = [
          'div[role="dialog"] div[role="textbox"][contenteditable="true"]',
          'div[role="dialog"] div[data-lexical-editor="true"][contenteditable="true"]',
          'div[data-lexical-editor="true"][contenteditable="true"]',
          'div[role="textbox"][contenteditable="true"]:not([aria-label*="comment" i]):not([aria-label*="মন্তব্য" i])',
          'div[data-editor="true"]',
          'textarea[name="xc_message"]',
          'textarea[name="status"]',
          'div[role="dialog"] textarea',
          'form[action*="/composer/"] textarea',
          'textarea[placeholder*="Write something" i]',
          'textarea[aria-label*="Write something" i]',
        ];

        let editor: HTMLElement | null = null;
        for (const sel of editorSelectors) {
          const els = Array.from(document.querySelectorAll<HTMLElement>(sel));
          for (const el of els) {
            if (el.offsetParent !== null || el.getBoundingClientRect().height > 0) {
              editor = el;
              break;
            }
          }
          if (editor) break;
        }

        if (!editor) {
          window.postMessage({
            type: 'AGP_MAIN_INJECT_CAPTION_RESPONSE',
            messageId: messageId,
            success: false,
            reason: 'Editor not found in MAIN world',
          }, '*');
          return;
        }

        // Handle native <textarea> on m.facebook.com / mobile layouts cleanly
        if (editor instanceof HTMLTextAreaElement) {
          const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set;
          editor.focus();
          if (setter) {
            setter.call(editor, caption);
          } else {
            editor.value = caption;
          }
          editor.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertFromPaste', data: caption }));
          editor.dispatchEvent(new Event('change', { bubbles: true }));
          window.postMessage({
            type: 'AGP_MAIN_INJECT_CAPTION_RESPONSE',
            messageId: messageId,
            success: editor.value.trim().length > 0,
            charCount: editor.value.trim().length,
          }, '*');
          return;
        }

        // Guard: If editor already has this caption (or >= 70% match), do NOT inject again!
        const existingText = (editor.textContent || '').trim();
        const snippet = caption.trim().slice(0, 30);
        if (existingText.length >= caption.trim().length * 0.7 && (!snippet || existingText.includes(snippet))) {
          window.postMessage({
            type: 'AGP_MAIN_INJECT_CAPTION_RESPONSE',
            messageId: messageId,
            success: true,
            charCount: existingText.length,
          }, '*');
          return;
        }

        // Focus editor
        editor.focus();
        window.focus();

        const mouseOpts = { bubbles: true, cancelable: true, view: window };
        editor.dispatchEvent(new PointerEvent('pointerdown', mouseOpts));
        editor.dispatchEvent(new MouseEvent('mousedown', mouseOpts));
        editor.dispatchEvent(new PointerEvent('pointerup', mouseOpts));
        editor.dispatchEvent(new MouseEvent('mouseup', mouseOpts));
        editor.dispatchEvent(new MouseEvent('click', mouseOpts));

        // Clear existing text cleanly
        const sel = window.getSelection();
        if (sel) {
          const range = document.createRange();
          range.selectNodeContents(editor);
          sel.removeAllRanges();
          sel.addRange(range);
          editor.dispatchEvent(new InputEvent('beforeinput', {
            bubbles: true,
            cancelable: true,
            inputType: 'deleteContentBackward',
          }));
        }
        document.execCommand('selectAll', false);
        document.execCommand('delete', false);

        if (sel) {
          const range = document.createRange();
          const targetNode = editor.querySelector('p') || editor;
          if (targetNode.childNodes.length > 0) {
            range.setStart(targetNode, 0);
            range.setEnd(targetNode, targetNode.childNodes.length);
          } else {
            range.selectNodeContents(targetNode);
          }
          range.collapse(true);
          sel.removeAllRanges();
          sel.addRange(range);
        }
        document.dispatchEvent(new Event('selectionchange'));

        // Prepare rich multi-line HTML preserving all paragraphs, bullets, and styled formatting
        const htmlParagraphs = convertToRichHtml(caption);

        let injected = false;

        // Method 1: Synthetic Paste with DataTransfer in MAIN world (ultra-fast)
        try {
          const dt = new DataTransfer();
          dt.setData('text/plain', caption);
          dt.setData('text/html', htmlParagraphs);

          const pasteEvent = new ClipboardEvent('paste', {
            bubbles: true,
            cancelable: true,
            clipboardData: dt,
          });
          editor.dispatchEvent(pasteEvent);

          // Direct Lexical instance integration in MAIN world
          const lexicalEditor = (editor as any).__lexicalEditor;
          if (lexicalEditor && typeof lexicalEditor.dispatchCommand === 'function') {
            try {
              lexicalEditor.dispatchCommand(16, pasteEvent);
            } catch (_) {}
          }

          let textAfter = (editor.textContent || '').trim();
          if (!textAfter || textAfter.length < 5) {
            await new Promise(function (r) { setTimeout(r, 5); });
            textAfter = (editor.textContent || '').trim();
          }

          // Fallback 1: beforeinput with insertFromPaste
          if (!textAfter || textAfter.length < 5) {
            editor.dispatchEvent(new InputEvent('beforeinput', {
              bubbles: true,
              cancelable: true,
              inputType: 'insertFromPaste',
              dataTransfer: dt,
            }));
            await new Promise(function (r) { setTimeout(r, 5); });
            textAfter = (editor.textContent || '').trim();
          }

          // Fallback 2: document.execCommand insertHTML
          if (!textAfter || textAfter.length < 5) {
            try {
              document.execCommand('insertHTML', false, htmlParagraphs);
              await new Promise(function (r) { setTimeout(r, 5); });
              textAfter = (editor.textContent || '').trim();
            } catch (_) {}
          }

          const blockElements = editor.querySelectorAll('p, h1, h2, h3, ul, ol, li, blockquote');
          const hasRichBlocks = editor.querySelectorAll('h1, h2, ul, ol, blockquote').length > 0;
          if (textAfter.length > 0 && (!caption.includes('\n') || blockElements.length > 1 || hasRichBlocks || textAfter.length >= caption.trim().length * 0.4)) {
            injected = true;
          }
        } catch (_) {}

        // Method 2: Keystroke simulation with non-collapsing empty lines
        if (!injected) {
          document.execCommand('selectAll', false);
          document.execCommand('delete', false);

          for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            const isLast = i === lines.length - 1;

            if (line.length > 0) {
              document.execCommand('insertText', false, line);
            } else {
              // Non-breaking space ensures empty spacer line / paragraph NEVER collapses in Facebook!
              document.execCommand('insertText', false, '\u00A0');
            }


            if (!isLast) {
              editor.dispatchEvent(new KeyboardEvent('keydown', {
                key: 'Enter',
                code: 'Enter',
                keyCode: 13,
                which: 13,
                bubbles: true,
                cancelable: true,
              }));

              editor.dispatchEvent(new InputEvent('beforeinput', {
                inputType: 'insertParagraph',
                bubbles: true,
                cancelable: true,
              }));

              document.execCommand('insertParagraph', false);

              editor.dispatchEvent(new InputEvent('input', {
                inputType: 'insertParagraph',
                bubbles: true,
              }));

              editor.dispatchEvent(new KeyboardEvent('keyup', {
                key: 'Enter',
                code: 'Enter',
                keyCode: 13,
                which: 13,
                bubbles: true,
              }));
            }
          }
        }

        // Trigger input and selectionchange events to inform React & Lexical
        editor.dispatchEvent(new Event('input', { bubbles: true }));
        editor.dispatchEvent(new Event('change', { bubbles: true }));
        document.dispatchEvent(new Event('selectionchange'));

        let finalText = (editor.textContent || '').trim();
        if (!finalText) {
          await new Promise(function (r) { setTimeout(r, 5); });
          finalText = (editor.textContent || '').trim();
        }

        window.postMessage({
          type: 'AGP_MAIN_INJECT_CAPTION_RESPONSE',
          messageId: messageId,
          success: finalText.length > 0,
          charCount: finalText.length,
        }, '*');
      } catch (err: any) {
        window.postMessage({
          type: 'AGP_MAIN_INJECT_CAPTION_RESPONSE',
          messageId: messageId,
          success: false,
          error: err ? err.message : String(err),
        }, '*');
      }
    });

    // 4. Main-world Join Group Trigger
    window.addEventListener('message', async function (e) {
      if (e.source !== window || !e.data || e.data.type !== 'AGP_MAIN_JOIN_GROUP') return;
      const { messageId } = e.data;
      try {
        const joinSelectors = [
          '[aria-label*="Join group" i]',
          '[aria-label*="Join Group" i]',
          '[aria-label*="গ্রুপে যোগ দিন" i]',
          '[aria-label*="যোগ দিন" i]',
          '[aria-label*="গ্রুপে যুক্ত হন" i]',
          '[aria-label*="Request to join" i]',
          '[aria-label*="Request to Join" i]',
          '[aria-label*="গ্রুপে যোগ দেওয়ার অনুরোধ" i]',
          '[aria-label*="যোগ দেওয়ার অনুরোধ" i]',
          'div[role="button"][aria-label*="Join" i]',
          'div[role="button"][aria-label*="যোগ" i]',
        ];
        let joinBtn: HTMLElement | null = null;
        for (const sel of joinSelectors) {
          const el = document.querySelector<HTMLElement>(sel);
          if (el && (el.offsetParent !== null || el.getBoundingClientRect().height > 0)) {
            joinBtn = el;
            break;
          }
        }
        if (!joinBtn) {
          const allBtns = Array.from(document.querySelectorAll<HTMLElement>('div[role="button"], button'));
          for (const b of allBtns) {
            const t = (b.innerText || b.textContent || '').trim().toLowerCase();
            if (t === 'join group' || t === 'join' || t === 'গ্রুপে যোগ দিন' || t === 'যোগ দিন' || t === 'request to join') {
              joinBtn = b;
              break;
            }
          }
        }
        if (joinBtn) {
          joinBtn.focus();
          const mouseOpts = { bubbles: true, cancelable: true, view: window };
          joinBtn.dispatchEvent(new PointerEvent('pointerdown', mouseOpts));
          joinBtn.dispatchEvent(new MouseEvent('mousedown', mouseOpts));
          joinBtn.dispatchEvent(new PointerEvent('pointerup', mouseOpts));
          joinBtn.dispatchEvent(new MouseEvent('mouseup', mouseOpts));
          joinBtn.click();
          window.postMessage({ type: 'AGP_MAIN_JOIN_GROUP_RESPONSE', messageId, success: true }, '*');
        } else {
          window.postMessage({ type: 'AGP_MAIN_JOIN_GROUP_RESPONSE', messageId, success: false }, '*');
        }
      } catch (err: any) {
        window.postMessage({ type: 'AGP_MAIN_JOIN_GROUP_RESPONSE', messageId, success: false, error: String(err) }, '*');
      }
    });
  } catch (_) {}
})();
