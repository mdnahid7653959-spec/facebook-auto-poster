import React, { useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import '../../styles/globals.css';
import { BrandMark } from '../../components/common/BrandMark';

const OptionsRedirect: React.FC = () => {
  useEffect(() => {
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      const dashboardUrl = chrome.runtime.getURL('src/pages/dashboard/index.html');
      chrome.tabs.getCurrent(tab => {
        if (tab?.id) {
          chrome.tabs.update(tab.id, { url: dashboardUrl });
        } else {
          window.location.href = dashboardUrl;
        }
      });
    } else {
      window.location.href = '../dashboard/index.html';
    }
  }, []);

  return (
    <div className="flex items-center justify-center h-screen bg-surface-bg text-ink-secondary">
      <div className="text-center space-y-3">
        <BrandMark size={36} className="mx-auto" />
        <h2 className="text-sm font-medium text-ink-primary">Opening AI Group Poster</h2>
      </div>
    </div>
  );
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <OptionsRedirect />
  </React.StrictMode>
);
