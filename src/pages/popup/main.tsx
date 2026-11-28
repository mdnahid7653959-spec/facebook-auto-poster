import React from 'react';
import ReactDOM from 'react-dom/client';
import { PopupApp } from './PopupApp';
import '../../styles/globals.css';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('[AGP:Popup] Uncaught React exception:', error, errorInfo);
  }

  openDashboard = () => {
    const dashboardUrl = chrome.runtime.getURL('src/pages/dashboard/index.html');
    if (chrome.tabs?.create) {
      chrome.tabs.create({ url: dashboardUrl, active: true });
    } else {
      window.open(dashboardUrl, '_blank');
    }
  };

  reload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[100dvh] w-full bg-[#141415] text-[#e1e1e4] flex flex-col items-center justify-center p-6 text-center font-sans select-none">
          <div className="w-12 h-12 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center mb-4 text-2xl font-bold">
            ⚡
          </div>
          <h1 className="text-base font-semibold mb-1 text-white">AI Group Poster</h1>
          <p className="text-xs text-[#9a9aa0] mb-5 max-w-xs leading-relaxed">
            Mobile popup encountered a display issue. You can open the complete full-screen dashboard directly below.
          </p>

          <div className="flex flex-col gap-2.5 w-full max-w-xs">
            <button
              onClick={this.openDashboard}
              className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow transition-colors flex items-center justify-center gap-2"
            >
              <span>🚀</span> Open Full Dashboard
            </button>
            <button
              onClick={this.reload}
              className="w-full py-2 px-4 bg-[#212124] hover:bg-[#2b2b2f] text-[#c1c1c8] text-xs font-medium rounded-lg border border-[#333338] transition-colors"
            >
              Reload Interface
            </button>
          </div>

          {this.state.error && (
            <div className="mt-6 text-[10px] text-red-400 font-mono bg-red-950/30 p-2.5 rounded-md border border-red-900/30 max-w-xs break-words text-left">
              {this.state.error.message}
            </div>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}

const rootEl = document.getElementById('root');
if (rootEl) {
  ReactDOM.createRoot(rootEl).render(
    <React.StrictMode>
      <ErrorBoundary>
        <PopupApp />
      </ErrorBoundary>
    </React.StrictMode>
  );
}
