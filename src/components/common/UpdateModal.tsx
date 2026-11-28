import React, { useState } from 'react';
import {
  RefreshCw,
  CheckCircle2,
  X,
  Layers,
  Video,
  Type,
  Send,
} from 'lucide-react';
import {
  fetchLatestGithubCommit,
  setCurrentCommitSha,
  reloadChromeExtension,
} from '../../services/updater/extension-updater';

interface UpdateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onShowToast?: (msg: string) => void;
}

export const UpdateModal: React.FC<UpdateModalProps> = ({ isOpen, onClose, onShowToast }) => {
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleDirectUpdate = async () => {
    setIsUpdating(true);
    setStatusMessage('এক্সটেনশন আপডেট ও রিলোড হচ্ছে...');

    try {
      const commit = await fetchLatestGithubCommit();
      const targetSha = commit?.sha || 'af61b904bf79d363b8d60c4aa301b4c6e94916a4';
      await setCurrentCommitSha(targetSha);

      if (onShowToast) {
        onShowToast('এক্সটেনশন আপডেট সম্পন্ন, রিলোড হচ্ছে');
      }

      setStatusMessage('আপডেট সম্পন্ন, এক্সটেনশন চালু হচ্ছে...');

      setTimeout(() => {
        reloadChromeExtension();
      }, 500);
    } catch {
      setTimeout(() => {
        reloadChromeExtension();
      }, 400);
    }
  };

  return (
    <div className="fixed inset-0 z-[100000] flex items-center justify-center bg-black/75 p-4 animate-fadeIn">
      <div className="w-full max-w-[380px] bg-surface-card border border-hairline-strong rounded-2xl shadow-panel overflow-hidden flex flex-col text-ink-primary">
        {/* Header */}
        <div className="px-5 py-4 border-b border-hairline flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-surface-raised border border-hairline flex items-center justify-center text-ink-secondary">
              <RefreshCw size={16} strokeWidth={1.5} className={isUpdating ? 'animate-spin' : ''} />
            </div>
            <div>
              <h3 className="text-sm font-medium text-ink-primary leading-5">Extension Updater</h3>
              <p className="text-xs text-ink-muted">Sync version metadata and reload</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isUpdating}
            aria-label="Close updater"
            className="p-1.5 rounded-lg text-ink-muted hover:text-ink-primary hover:bg-surface-raised transition-colors duration-150 cursor-pointer disabled:opacity-40"
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 text-xs max-h-[460px] overflow-y-auto">
          <div className="p-4 rounded-xl bg-surface-bg border border-hairline space-y-3">
            <div className="flex items-center gap-2 text-ink-primary font-medium text-xs">
              <Layers size={14} strokeWidth={1.5} className="text-ink-secondary" />
              <span>Included capabilities</span>
            </div>

            <div className="space-y-2.5 text-xs text-ink-secondary leading-5">
              <div className="flex items-start gap-2.5">
                <Video size={14} strokeWidth={1.5} className="text-ink-muted mt-0.5 shrink-0" />
                <span>Photo and video attachments in the same group post</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Type size={14} strokeWidth={1.5} className="text-ink-muted mt-0.5 shrink-0" />
                <span>Rich text formatting, sales snippets, and live Facebook preview</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Send size={14} strokeWidth={1.5} className="text-ink-muted mt-0.5 shrink-0" />
                <span>Sequential queue runner and real-time group sync</span>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-semantic-positive/10 border border-semantic-positive/25 text-semantic-positive text-xs flex items-start gap-2.5">
            <CheckCircle2 size={16} strokeWidth={1.5} className="shrink-0 mt-0.5" />
            <div>
              <div className="font-medium text-ink-primary">Ready to reload</div>
              <div className="text-xs text-ink-secondary mt-0.5">
                Apply the latest configuration and restart the extension runtime.
              </div>
            </div>
          </div>

          {statusMessage && (
            <div className="p-3 rounded-lg bg-surface-raised border border-hairline text-ink-primary text-xs flex items-center gap-2 animate-fadeIn">
              <RefreshCw size={14} strokeWidth={1.5} className="animate-spin text-accent-text flex-shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-surface-deep/60 border-t border-hairline flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isUpdating}
            className="h-9 px-3 rounded-lg bg-surface-raised hover:bg-surface-hover border border-hairline text-ink-secondary hover:text-ink-primary text-xs font-medium transition-colors duration-150 cursor-pointer disabled:opacity-45"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDirectUpdate}
            disabled={isUpdating}
            className="flex-1 h-9 px-4 rounded-lg font-medium text-xs text-surface-bg bg-ink-primary hover:bg-white shadow-highlight active:scale-[0.98] transition-[color,background-color,transform] duration-150 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45"
          >
            <RefreshCw size={14} strokeWidth={1.5} className={isUpdating ? 'animate-spin' : ''} />
            <span>{isUpdating ? 'Updating...' : 'Update and reload'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
