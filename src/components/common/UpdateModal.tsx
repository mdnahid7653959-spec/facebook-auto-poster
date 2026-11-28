import React, { useState, useEffect, useCallback } from 'react';
import {
  RefreshCw,
  CheckCircle2,
  X,
  Layers,
  Smartphone,
  Download,
  ExternalLink,
  ArrowUpCircle,
  AlertCircle,
  Terminal,
  Check,
} from 'lucide-react';
import {
  fetchLatestGithubCommit,
  getCurrentCommitSha,
  setCurrentCommitSha,
  reloadChromeExtension,
  pingLocalCompanion,
  requestCompanionUpdate,
  isCommitUpToDate,
  downloadMobileZip,
  openExtensionsPage,
  GithubCommitInfo,
  GITHUB_REPO_URL,
  MOBILE_ZIP_URL,
} from '../../services/updater/extension-updater';

export interface UpdateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onShowToast?: (msg: string) => void;
}

export const UpdateModal: React.FC<UpdateModalProps> = ({
  isOpen,
  onClose,
  onShowToast,
}) => {
  const [isChecking, setIsChecking] = useState<boolean>(true);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [currentSha, setCurrentSha] = useState<string>('');
  const [latestCommit, setLatestCommit] = useState<GithubCommitInfo | null>(null);
  const [isUpToDate, setIsUpToDate] = useState<boolean>(true);
  const [companionRunning, setCompanionRunning] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [downloadTriggered, setDownloadTriggered] = useState<boolean>(false);

  const checkUpdates = useCallback(async () => {
    setIsChecking(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const [sha, commit, compOk] = await Promise.all([
        getCurrentCommitSha(),
        fetchLatestGithubCommit(),
        pingLocalCompanion(),
      ]);

      setCurrentSha(sha || '');
      setLatestCommit(commit);
      setCompanionRunning(compOk);

      if (commit) {
        const upToDate = isCommitUpToDate(sha, commit.sha);
        setIsUpToDate(upToDate);
      } else {
        setErrorMessage('GitHub API সংযুক্ত হতে পারেনি। ইন্টারনেট কানেকশন চেক করুন বা ডিরেক্ট লিঙ্ক ব্যবহার করুন।');
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'আপডেট তথ্য সংগ্রহ করতে সমস্যা হয়েছে');
    } finally {
      setIsChecking(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      setDownloadTriggered(false);
      checkUpdates();
    }
  }, [isOpen, checkUpdates]);

  if (!isOpen) return null;

  const currentShortSha = currentSha ? currentSha.substring(0, 7) : 'v1.0.1';
  const latestShortSha = latestCommit?.shortSha || '';

  const handleDownload = () => {
    downloadMobileZip();
    setDownloadTriggered(true);
    const msg = 'AI-Group-Poster-Mobile.zip ডাউনলোড শুরু হয়েছে';
    setStatusMessage(msg);
    if (onShowToast) onShowToast(msg);
  };

  const handleOpenExtensionsPage = () => {
    openExtensionsPage();
    if (onShowToast) onShowToast('Extensions পেজ ওপেন হচ্ছে');
  };

  const handleRestartRuntime = async () => {
    setIsUpdating(true);
    setStatusMessage('এক্সটেনশন রানটাইম রিলোড হচ্ছে...');

    if (latestCommit?.sha) {
      await setCurrentCommitSha(latestCommit.sha);
    }

    if (onShowToast) {
      onShowToast('এক্সটেনশন রিলোড হচ্ছে...');
    }

    setTimeout(() => {
      reloadChromeExtension();
    }, 450);
  };

  const handleCompanionUpdate = async () => {
    setIsUpdating(true);
    setStatusMessage('লোকাল কম্প্যানিয়ন দিয়ে git pull ও build হচ্ছে...');

    try {
      const result = await requestCompanionUpdate();
      if (result.success) {
        setStatusMessage('বিল্ড সফল! এক্সটেনশন রিলোড হচ্ছে...');
        if (onShowToast) onShowToast('বিল্ড সফল, এক্সটেনশন রিলোড হচ্ছে');
        setTimeout(() => {
          reloadChromeExtension();
        }, 700);
      } else {
        setIsUpdating(false);
        setErrorMessage(result.message || 'বিল্ড ব্যর্থ হয়েছে');
      }
    } catch (err: any) {
      setIsUpdating(false);
      setErrorMessage(err?.message || 'কম্প্যানিয়ন সার্ভারে এরর হয়েছে');
    }
  };

  return (
    <div className="fixed inset-0 z-[100000] flex items-center justify-center bg-black/80 p-3 sm:p-4 animate-fadeIn">
      <div className="w-full max-w-[420px] bg-surface-card border border-hairline-strong rounded-2xl shadow-panel overflow-hidden flex flex-col text-ink-primary max-h-[92vh]">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-hairline flex items-center justify-between bg-surface-bg/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-surface-raised border border-hairline flex items-center justify-center text-ink-secondary">
              <RefreshCw
                size={16}
                strokeWidth={1.5}
                className={isChecking || isUpdating ? 'animate-spin text-accent-text' : ''}
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-ink-primary leading-tight">Extension Updater</h3>
                <span className="font-mono text-[10px] px-1.5 py-0.5 rounded border border-hairline bg-surface-raised text-ink-muted">
                  {currentShortSha}
                </span>
              </div>
              <p className="text-[11px] text-ink-muted">GitHub Live Sync & Kiwi Mobile Updater</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={checkUpdates}
              disabled={isChecking || isUpdating}
              title="Re-check GitHub"
              aria-label="Re-check GitHub"
              className="p-1.5 rounded-lg text-ink-muted hover:text-ink-primary hover:bg-surface-raised transition-colors duration-150 cursor-pointer disabled:opacity-40"
            >
              <RefreshCw size={14} strokeWidth={1.5} className={isChecking ? 'animate-spin' : ''} />
            </button>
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
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 space-y-3.5 text-xs overflow-y-auto flex-1">
          {/* Status Card */}
          {isChecking ? (
            <div className="p-3.5 rounded-xl bg-surface-bg border border-hairline flex items-center gap-3 animate-pulse">
              <RefreshCw size={16} strokeWidth={1.5} className="animate-spin text-accent-text shrink-0" />
              <div>
                <div className="text-xs font-medium text-ink-primary">Checking GitHub updates...</div>
                <div className="text-[11px] text-ink-muted">Connecting to mdnahid7653959-spec/facebook-group-automation</div>
              </div>
            </div>
          ) : errorMessage && !latestCommit ? (
            <div className="p-3.5 rounded-xl bg-semantic-negative/10 border border-semantic-negative/30 text-xs space-y-2">
              <div className="flex items-start gap-2.5">
                <AlertCircle size={16} strokeWidth={1.5} className="text-semantic-negative shrink-0 mt-0.5" />
                <div className="flex-1">
                  <div className="font-medium text-ink-primary">Could not reach GitHub API</div>
                  <div className="text-[11px] text-ink-secondary mt-0.5 leading-relaxed">{errorMessage}</div>
                </div>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={checkUpdates}
                  className="px-2.5 py-1 text-[11px] font-medium rounded-md bg-surface-raised border border-hairline hover:bg-surface-hover transition-colors"
                >
                  Retry check
                </button>
                <a
                  href={GITHUB_REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 text-[11px] font-medium text-accent-text hover:underline flex items-center gap-1"
                >
                  <span>Open GitHub</span>
                  <ExternalLink size={10} strokeWidth={1.5} />
                </a>
              </div>
            </div>
          ) : isUpToDate ? (
            <div className="p-3.5 rounded-xl bg-semantic-positive/10 border border-semantic-positive/30 space-y-2">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 size={16} strokeWidth={1.5} className="text-semantic-positive shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-ink-primary text-xs flex items-center gap-1.5">
                    <span>You're on the latest version</span>
                    <span className="font-mono text-[10px] px-1.5 py-0.2 bg-semantic-positive/20 text-semantic-positive rounded">
                      {latestShortSha || currentShortSha}
                    </span>
                  </div>
                  <div className="text-[11px] text-ink-secondary mt-1 truncate" title={latestCommit?.message}>
                    {latestCommit?.message || 'Resilient multi-account Facebook automation'}
                  </div>
                  {latestCommit?.relativeTime && (
                    <div className="text-[10px] text-ink-muted mt-0.5">
                      Updated {latestCommit.relativeTime} by {latestCommit.author}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-3.5 rounded-xl bg-accent/10 border border-accent/35 space-y-2.5">
              <div className="flex items-start gap-2.5">
                <ArrowUpCircle size={18} strokeWidth={1.5} className="text-accent-text shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-ink-primary text-xs flex items-center gap-1.5 flex-wrap">
                    <span>New Update Available!</span>
                    <span className="font-mono text-[10px] px-1.5 py-0.2 bg-surface-raised border border-hairline rounded text-ink-muted">
                      {currentShortSha}
                    </span>
                    <span className="text-[10px] text-ink-muted">→</span>
                    <span className="font-mono text-[10px] px-1.5 py-0.2 bg-accent/25 text-accent-text border border-accent-soft/30 rounded font-semibold">
                      {latestShortSha}
                    </span>
                  </div>
                  <div className="text-[11px] font-medium text-ink-primary mt-1.5 leading-snug">
                    "{latestCommit?.message}"
                  </div>
                  {latestCommit?.relativeTime && (
                    <div className="text-[10px] text-ink-muted mt-0.5">
                      Committed {latestCommit.relativeTime} by {latestCommit.author}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Kiwi Browser / Mobile 1-Click Update Card */}
          <div className="p-3.5 rounded-xl bg-surface-bg border border-hairline space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-ink-primary font-medium text-xs">
                <Smartphone size={14} strokeWidth={1.5} className="text-accent-text" />
                <span>Kiwi Browser (Mobile) Update</span>
              </div>
              <span className="text-[10px] font-mono text-ink-muted uppercase">1-Click ZIP</span>
            </div>

            <p className="text-[11px] text-ink-secondary leading-relaxed">
              মোবাইলে Kiwi Browser ব্যবহার করলে নিচের বাটনে ক্লিক করে নতুন ভার্সনের জিপ ডাউনলোড করে লোড করুন:
            </p>

            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={handleDownload}
                className="flex-1 h-9 px-3 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-medium transition-all duration-150 flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.98] cursor-pointer"
              >
                {downloadTriggered ? (
                  <>
                    <Check size={14} strokeWidth={2} />
                    <span>Downloaded! Download Again</span>
                  </>
                ) : (
                  <>
                    <Download size={14} strokeWidth={1.5} />
                    <span>Download Mobile ZIP</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleOpenExtensionsPage}
                className="h-9 px-3 rounded-lg bg-surface-raised hover:bg-surface-hover border border-hairline text-ink-secondary hover:text-ink-primary text-xs font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                title="Open chrome://extensions in Kiwi Browser"
              >
                <Layers size={13} strokeWidth={1.5} />
                <span>Kiwi Extensions</span>
              </button>
            </div>

            {/* Quick Kiwi Guide */}
            <div className="pt-2 border-t border-hairline/60 space-y-1 text-[11px] text-ink-muted">
              <div className="flex items-start gap-1.5">
                <span className="font-mono text-accent-text font-bold">1.</span>
                <span>'Download Mobile ZIP' এ ক্লিক করুন।</span>
              </div>
              <div className="flex items-start gap-1.5">
                <span className="font-mono text-accent-text font-bold">2.</span>
                <span>Kiwi Browser-এর ৩-ডট মেনু থেকে <b>Extensions</b> পেজে যান।</span>
              </div>
              <div className="flex items-start gap-1.5">
                <span className="font-mono text-accent-text font-bold">3.</span>
                <span><b>+ (from .zip/.crx/.user.js)</b> বাটনে ট্যাপ করে ডাউনলোড করা জিপ ফাইলটি সিলেক্ট করুন।</span>
              </div>
            </div>
          </div>

          {/* Desktop Companion or Runtime Card */}
          {companionRunning ? (
            <div className="p-3 rounded-xl bg-accent/10 border border-accent/25 space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-ink-primary">
                <div className="flex items-center gap-2">
                  <Terminal size={14} strokeWidth={1.5} className="text-accent-text" />
                  <span>Desktop Companion Active (Port 3959)</span>
                </div>
              </div>
              <p className="text-[11px] text-ink-secondary">
                1-ক্লিকে GitHub থেকে নতুন কোড পুল এবং বিল্ড করতে নিচের বাটনটি ব্যবহার করুন:
              </p>
              <button
                type="button"
                onClick={handleCompanionUpdate}
                disabled={isUpdating}
                className="w-full h-8 px-3 rounded-lg bg-ink-primary hover:bg-white text-surface-bg text-xs font-medium transition-all duration-150 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
              >
                <RefreshCw size={13} strokeWidth={1.5} className={isUpdating ? 'animate-spin' : ''} />
                <span>Auto Git Pull & Rebuild</span>
              </button>
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-surface-bg border border-hairline flex items-center justify-between text-xs gap-3">
              <div className="min-w-0">
                <div className="font-medium text-ink-primary text-xs">Runtime Restart</div>
                <div className="text-[11px] text-ink-muted">রিসেন্ট পরিবর্তন কার্যকর করতে রিলোড দিন</div>
              </div>
              <button
                type="button"
                onClick={handleRestartRuntime}
                disabled={isUpdating}
                className="h-8 px-3 rounded-lg bg-surface-raised hover:bg-surface-hover border border-hairline text-ink-primary text-xs font-medium transition-colors shrink-0 flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
              >
                <RefreshCw size={12} strokeWidth={1.5} className={isUpdating ? 'animate-spin' : ''} />
                <span>Reload</span>
              </button>
            </div>
          )}

          {/* Status or in-progress feedback */}
          {statusMessage && (
            <div className="p-2.5 rounded-lg bg-surface-raised border border-hairline text-ink-primary text-[11px] flex items-center gap-2 animate-fadeIn">
              <RefreshCw size={12} strokeWidth={1.5} className="animate-spin text-accent-text shrink-0" />
              <span className="truncate">{statusMessage}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-5 py-3 bg-surface-deep/60 border-t border-hairline flex items-center justify-between gap-2">
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] text-ink-muted hover:text-ink-secondary flex items-center gap-1 transition-colors"
          >
            <span>View GitHub</span>
            <ExternalLink size={11} strokeWidth={1.5} />
          </a>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isUpdating}
              className="h-8 px-3 rounded-lg bg-surface-raised hover:bg-surface-hover border border-hairline text-ink-secondary hover:text-ink-primary text-xs font-medium transition-colors duration-150 cursor-pointer disabled:opacity-45"
            >
              Close
            </button>
            <button
              type="button"
              onClick={!isUpToDate ? handleDownload : handleRestartRuntime}
              disabled={isUpdating || isChecking}
              className="h-8 px-3.5 rounded-lg font-medium text-xs text-white bg-accent hover:bg-accent-hover shadow-highlight active:scale-[0.98] transition-all duration-150 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45"
            >
              {!isUpToDate ? (
                <>
                  <Download size={13} strokeWidth={1.5} />
                  <span>Download Update</span>
                </>
              ) : (
                <>
                  <RefreshCw size={12} strokeWidth={1.5} className={isUpdating ? 'animate-spin' : ''} />
                  <span>Restart Runtime</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
