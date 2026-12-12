import React, { useState } from 'react';
import {
  Smartphone,
  Download,
  CheckCircle2,
  ExternalLink,
  Copy,
  X,
  Check,
  Globe,
} from 'lucide-react';

interface MobileSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onShowToast?: (msg: string) => void;
}

export const MobileSetupModal: React.FC<MobileSetupModalProps> = ({
  isOpen,
  onClose,
  onShowToast,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const downloadUrl =
    'https://github.com/mdnahid7653959-spec/facebook-group-automation/releases/download/v1.0.1/AI-Group-Poster-Kiwi.zip';
  const repoUrl =
    'https://github.com/mdnahid7653959-spec/facebook-group-automation';

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(downloadUrl);
      setCopied(true);
      if (onShowToast) onShowToast('মোবাইল ডাউনলোড লিংক কপি হয়েছে');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  return (
    <div className="fixed inset-0 z-[100000] flex items-center justify-center bg-black/75 p-3 animate-fadeIn">
      <div className="w-full max-w-[390px] bg-surface-card border border-hairline-strong rounded-2xl shadow-panel overflow-hidden flex flex-col text-ink-primary max-h-[92vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-hairline flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-surface-raised border border-hairline flex items-center justify-center text-ink-secondary">
              <Smartphone size={16} strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="text-sm font-medium text-ink-primary leading-5">Mobile Setup Guide</h3>
              <p className="text-xs text-ink-muted">Android ফোনে এক্সটেনশন ব্যবহারের নিয়ম</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close mobile guide"
            className="p-1.5 rounded-lg text-ink-muted hover:text-ink-primary hover:bg-surface-raised transition-colors duration-150 cursor-pointer"
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-4 space-y-3 text-xs overflow-y-auto flex-1">
          <div className="p-3 rounded-xl bg-surface-bg border border-hairline text-xs leading-5 text-ink-secondary">
            <strong className="font-medium text-ink-primary">Android support:</strong> Kiwi Browser বা Lemur Browser দিয়ে কম্পিউটার ছাড়াই সব গ্রুপে পোস্ট ও জয়েন করা যাবে।
          </div>

          <div className="space-y-2">
            {/* Step 01 */}
            <div className="p-3 rounded-xl bg-surface-bg border border-hairline space-y-1">
              <div className="font-medium text-xs text-ink-primary flex items-center gap-2">
                <span className="font-mono text-[11px] text-accent-text tabular-nums">01</span>
                <span>Kiwi Browser ইন্সটল করুন</span>
              </div>
              <p className="text-xs text-ink-secondary pl-6 leading-5">
                ফোনের Google Play Store থেকে Kiwi Browser বা Lemur Browser ডাউনলোড করে ওপেন করুন।
              </p>
            </div>

            {/* Step 02 */}
            <div className="p-3 rounded-xl bg-surface-bg border border-hairline space-y-2">
              <div className="font-medium text-xs text-ink-primary flex items-center gap-2">
                <span className="font-mono text-[11px] text-accent-text tabular-nums">02</span>
                <span>মোবাইল জিপ ফাইল ডাউনলোড করুন</span>
              </div>
              <p className="text-xs text-ink-secondary pl-6 leading-5">
                ফোনে <code className="bg-surface-raised px-1.5 py-0.5 rounded text-ink-primary font-mono text-[11px]">AI-Group-Poster-Mobile.zip</code> ডাউনলোড করুন।
              </p>
              <div className="pl-6 flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="h-8 px-3 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-medium flex items-center gap-1.5 transition-colors duration-150 cursor-pointer"
                >
                  {copied ? <Check size={14} strokeWidth={1.5} /> : <Copy size={14} strokeWidth={1.5} />}
                  <span>{copied ? 'Copied' : 'Copy zip link'}</span>
                </button>
                <a
                  href={downloadUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="h-8 px-3 rounded-lg border border-hairline-strong hover:bg-surface-raised text-ink-secondary hover:text-ink-primary text-xs font-medium flex items-center gap-1.5 transition-colors duration-150"
                >
                  <Download size={14} strokeWidth={1.5} />
                  <span>Download</span>
                </a>
              </div>
            </div>

            {/* Step 03 */}
            <div className="p-3 rounded-xl bg-surface-bg border border-hairline space-y-1">
              <div className="font-medium text-xs text-ink-primary flex items-center gap-2">
                <span className="font-mono text-[11px] text-accent-text tabular-nums">03</span>
                <span>Kiwi Browser-এ এক্সটেনশন লোড করুন</span>
              </div>
              <ol className="text-xs text-ink-secondary pl-10 space-y-1 list-disc leading-5">
                <li>Kiwi Browser-এর মেনু (⋮) থেকে Extensions চাপুন।</li>
                <li>উপরে Developer mode অন করুন।</li>
                <li>+ (from .zip) বাটনে ডাউনলোড করা জিপ ফাইলটি সিলেক্ট করুন।</li>
              </ol>
            </div>

            {/* Step 04 */}
            <div className="p-3 rounded-xl bg-surface-bg border border-hairline space-y-1">
              <div className="font-medium text-xs text-ink-primary flex items-center gap-2">
                <span className="font-mono text-[11px] text-accent-text tabular-nums">04</span>
                <span>Desktop Site অন করে পোস্ট শুরু</span>
              </div>
              <p className="text-xs text-ink-secondary pl-6 leading-5">
                <code className="bg-surface-raised px-1.5 py-0.5 rounded font-mono text-[11px] text-ink-primary">facebook.com</code> এ গিয়ে মেনু থেকে Desktop site চালু করুন এবং এক্সটেনশন আইকন থেকে পোস্ট শুরু করুন।
              </p>
            </div>

            {/* Step 05 */}
            <div className="p-3 rounded-xl bg-semantic-positive/10 border border-semantic-positive/25 space-y-1">
              <div className="font-medium text-xs text-ink-primary flex items-center gap-2">
                <CheckCircle2 size={14} strokeWidth={1.5} className="text-semantic-positive shrink-0" />
                <span>Add to Home Screen</span>
              </div>
              <p className="text-xs text-ink-secondary pl-6 leading-5">
                ড্যাশবোর্ড ওপেন করে ব্রাউজার মেনু থেকে Add to Home screen চাপলে অ্যাপের মতো ওপেন হবে।
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 py-3 bg-surface-deep/60 border-t border-hairline flex items-center justify-between flex-shrink-0">
          <a
            href={repoUrl}
            target="_blank"
            rel="noreferrer"
            className="text-xs text-accent-text hover:underline flex items-center gap-1.5 font-medium"
          >
            <Globe size={14} strokeWidth={1.5} />
            <span>View repository</span>
            <ExternalLink size={12} strokeWidth={1.5} />
          </a>
          <button
            type="button"
            onClick={onClose}
            className="h-8 px-3 bg-surface-raised hover:bg-surface-hover border border-hairline text-ink-primary text-xs font-medium rounded-lg transition-colors duration-150 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
