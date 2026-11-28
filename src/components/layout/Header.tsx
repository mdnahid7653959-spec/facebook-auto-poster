import React, { useState } from 'react';
import { Button } from '../common/Button';
import { Play, Pause, ExternalLink, HelpCircle, RefreshCw, Menu } from 'lucide-react';
import { QueueState } from '../../types/queue';
import { UpdateModal } from '../common/UpdateModal';

interface HeaderProps {
  title: string;
  description?: string;
  queueState: QueueState;
  onStartQueue: () => void;
  onPauseQueue: () => void;
  onResumeQueue: () => void;
  onOpenOnboarding: () => void;
  onLoadDemoData: () => void;
  hasGroups: boolean;
  onToggleMobileMenu?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  description,
  queueState,
  onStartQueue,
  onPauseQueue,
  onResumeQueue,
  onOpenOnboarding,
  hasGroups,
  onToggleMobileMenu,
}) => {
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);

  return (
    <header className="h-14 md:h-16 px-4 md:px-8 border-b border-hairline bg-surface-bg flex items-center justify-between gap-2 md:gap-4 sticky top-0 z-30 flex-shrink-0">
      <div className="flex items-center gap-2.5 min-w-0">
        {onToggleMobileMenu && (
          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-label="Open navigation menu"
            className="md:hidden w-8 h-8 inline-flex items-center justify-center rounded-lg text-ink-secondary hover:text-ink-primary hover:bg-surface-raised transition-colors duration-150 flex-shrink-0"
          >
            <Menu size={18} strokeWidth={1.5} />
          </button>
        )}
        <div className="min-w-0">
          <h2 className="text-sm md:text-base font-medium text-ink-primary leading-5 truncate">{title}</h2>
          {description && (
            <p className="hidden sm:block text-xs text-ink-muted mt-0.5 leading-4 truncate">{description}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        {queueState.isRunning ? (
          queueState.isPaused ? (
            <Button
              variant="accent"
              size="sm"
              icon={<Play size={14} strokeWidth={1.5} />}
              onClick={onResumeQueue}
            >
              Resume queue
            </Button>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              icon={<Pause size={14} strokeWidth={1.5} className="text-semantic-warning" />}
              onClick={onPauseQueue}
            >
              Pause queue
            </Button>
          )
        ) : (
          <Button
            variant="accent"
            size="sm"
            icon={<Play size={14} strokeWidth={1.5} />}
            onClick={onStartQueue}
            disabled={!hasGroups}
          >
            Start queue
          </Button>
        )}

        <a
          href="https://www.facebook.com/groups/feed/"
          target="_blank"
          rel="noreferrer"
          className="hidden sm:inline-flex h-8 items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-ink-primary px-3 rounded-lg hover:bg-surface-raised transition-colors duration-150"
        >
          <span>Facebook</span>
          <ExternalLink size={12} strokeWidth={1.5} />
        </a>

        <Button
          variant="outline"
          size="sm"
          icon={<RefreshCw size={14} strokeWidth={1.5} />}
          onClick={() => setIsUpdateModalOpen(true)}
          title="Check updates and reload extension"
          aria-label="Update extension"
        >
          <span className="hidden sm:inline">Update</span>
        </Button>

        <button
          type="button"
          onClick={onOpenOnboarding}
          title="Open workflow guide"
          aria-label="Open workflow guide"
          className="w-8 h-8 inline-flex items-center justify-center text-ink-muted hover:text-ink-primary rounded-lg hover:bg-surface-raised transition-colors duration-150"
        >
          <HelpCircle size={16} strokeWidth={1.5} />
        </button>
      </div>

      <UpdateModal
        isOpen={isUpdateModalOpen}
        onClose={() => setIsUpdateModalOpen(false)}
      />
    </header>
  );
};
