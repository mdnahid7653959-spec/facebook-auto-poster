import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import {
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Compass,
} from 'lucide-react';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadDemoData: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onClose,
  onLoadDemoData,
}) => {
  const [step, setStep] = useState(0);

  const steps = [
    {
      title: 'Workflow overview',
      subtitle: 'Human-controlled posting across your Facebook groups',
      content: (
        <div className="space-y-3 text-xs text-ink-secondary leading-5">
          <p>
            AI Group Poster helps sellers and community managers organize target groups, prepare formatted posts, and publish sequentially with manual review at every step.
          </p>
          <div className="p-4 bg-surface-bg border border-hairline rounded-xl space-y-2">
            <div className="font-medium text-ink-primary">Sequence</div>
            <div className="grid grid-cols-1 gap-1.5 text-ink-secondary">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] text-accent-text tabular-nums">01</span>
                <span>Sync joined groups or import links</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] text-accent-text tabular-nums">02</span>
                <span>Compose caption, media, and listing fields</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] text-accent-text tabular-nums">03</span>
                <span>Start the queue to open each group in order</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] text-accent-text tabular-nums">04</span>
                <span>Review the Facebook post and confirm completion</span>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Add your Facebook groups',
      subtitle: 'Sync from your active session or import in bulk',
      content: (
        <div className="space-y-3 text-xs text-ink-secondary leading-5">
          <p>
            Open the <strong className="font-medium text-ink-primary">My groups</strong> tab to scan joined groups from Facebook, paste multiple URLs, or import a CSV file.
          </p>
          <p>
            Each URL is normalized and checked for duplicates by group ID or slug so the same group is never queued twice.
          </p>
        </div>
      ),
    },
    {
      title: 'Compose your post and templates',
      subtitle: 'Reusable placeholders, formatting tools, and media',
      content: (
        <div className="space-y-3 text-xs text-ink-secondary leading-5">
          <p>
            In <strong className="font-medium text-ink-primary">Create post</strong>, attach photos or videos, apply bold, lists, or dividers, and inspect the live Facebook preview before queuing.
          </p>
          <p>
            Templates substitute variables such as <code className="px-1.5 py-0.5 rounded bg-surface-bg border border-hairline font-mono text-[11px] text-ink-primary">{'{product_name}'}</code> and <code className="px-1.5 py-0.5 rounded bg-surface-bg border border-hairline font-mono text-[11px] text-ink-primary">{'{price}'}</code> across campaigns.
          </p>
        </div>
      ),
    },
    {
      title: 'Draft captions with AI writer',
      subtitle: 'Supports OpenAI, Google Gemini, or a custom endpoint',
      content: (
        <div className="space-y-3 text-xs text-ink-secondary leading-5">
          <p>
            Use <strong className="font-medium text-ink-primary">AI writer</strong> to draft marketplace copy in Bangla, Banglish, or English using your own API key stored locally.
          </p>
          <p>
            Refine existing drafts with Shorten, Expand, Make natural, or Translate controls without leaving the workspace.
          </p>
        </div>
      ),
    },
    {
      title: 'In-page Facebook helper dock',
      subtitle: 'Review and dispatch directly inside each group tab',
      content: (
        <div className="space-y-3 text-xs text-ink-secondary leading-5">
          <p>
            When a queued group opens, a compact helper dock appears in the bottom-right corner with wrong-group verification and one-click copy or paste controls.
          </p>
          <p>
            After reviewing the post in Facebook, confirm <strong className="font-medium text-ink-primary">Mark posted</strong> to log the entry and advance to the next group.
          </p>
        </div>
      ),
    },
  ];

  const currentStep = steps[step];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={currentStep.title}
      description={currentStep.subtitle}
      maxWidth="md"
    >
      <div className="space-y-6">
        {currentStep.content}

        <div className="flex items-center justify-center gap-1.5">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-1 rounded-full transition-[width,background-color] duration-150 ${
                i === step ? 'w-6 bg-accent-soft' : 'w-2 bg-surface-raised'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-hairline">
          <div>
            {step === 0 ? (
              <Button
                variant="outline"
                size="sm"
                icon={<Compass size={14} strokeWidth={1.5} />}
                onClick={() => {
                  onLoadDemoData();
                  onClose();
                }}
              >
                Go to groups
              </Button>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                icon={<ChevronLeft size={14} strokeWidth={1.5} />}
                onClick={() => setStep(prev => Math.max(0, prev - 1))}
              >
                Back
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {step < steps.length - 1 ? (
              <Button
                variant="primary"
                size="sm"
                icon={<ChevronRight size={14} strokeWidth={1.5} />}
                onClick={() => setStep(prev => prev + 1)}
              >
                Next
              </Button>
            ) : (
              <Button
                variant="accent"
                size="sm"
                icon={<CheckCircle2 size={14} strokeWidth={1.5} />}
                onClick={onClose}
              >
                Finish
              </Button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};
