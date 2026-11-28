import React, { useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import '../../styles/globals.css';
import { BrandMark } from '../../components/common/BrandMark';

const OptionsRedirect: React.FC = () => {
  useEffect(() => {
    // Safely determine target dashboard path for both mobile Kiwi Browser and desktop Chrome
    const currentHref = window.location.href;
    const targetUrl = currentHref.includes('/options/')
      ? currentHref.replace(/\/options\/index\.html.*/, '/dashboard/index.html')
      : '../dashboard/index.html';

    if (typeof chrome !== 'undefined' && chrome.tabs?.getCurrent) {
      chrome.tabs.getCurrent(tab => {
        if (tab?.id) {
          chrome.tabs.update(tab.id, { url: targetUrl });
        } else {
          window.location.href = targetUrl;
        }
      });
    } else {
      window.location.href = targetUrl;
    }
  }, []);

  return (
    <div className="flex items-center justify-center min-h-[100dvh] bg-surface-bg text-ink-secondary p-4">
      <div className="text-center space-y-3">
        <BrandMark size={36} className="mx-auto" />
        <h2 className="text-sm font-medium text-ink-primary">Opening AI Group Poster Dashboard</h2>
      </div>
    </div>
  );
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <OptionsRedirect />
  </React.StrictMode>
);
