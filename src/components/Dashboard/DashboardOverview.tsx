import React, { useState, useEffect } from 'react';
import { Group, FacebookAccountInfo } from '../../types/group';
import { Post } from '../../types/post';
import { QueueItem, QueueState, QueueStatistics } from '../../types/queue';
import { HistoryRecord } from '../../types/history';
import { getFacebookAccount } from '../../services/storage/chrome-storage';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import {
  ListOrdered,
  Play,
  Pause,
  Square,
  ExternalLink,
  Compass,
  ArrowRight,
  PenSquare,
} from 'lucide-react';
import { TabType } from '../layout/Sidebar';
import { formatTime } from '../../utils/helpers';

interface DashboardOverviewProps {
  groups: Group[];
  posts: Post[];
  queue: QueueItem[];
  queueState: QueueState;
  queueStats: QueueStatistics;
  history: HistoryRecord[];
  onNavigateTab: (tab: TabType) => void;
  onStartQueue: () => void;
  onPauseQueue: () => void;
  onResumeQueue: () => void;
  onStopQueue: () => void;
  onOpenGroupUrl: (url: string) => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  groups,
  posts,
  queue,
  queueState,
  queueStats,
  history,
  onNavigateTab,
  onStartQueue,
  onPauseQueue,
  onResumeQueue,
  onStopQueue,
  onOpenGroupUrl,
}) => {
  const [account, setAccount] = useState<FacebookAccountInfo | null>(null);

  useEffect(() => {
    getFacebookAccount().then(setAccount);
  }, []);

  const activeItem = queueState.currentItemId
    ? queue.find(q => q.id === queueState.currentItemId)
    : null;
  const activeGroup = activeItem ? groups.find(g => g.id === activeItem.groupId) : null;
  const activePost = activeItem ? posts.find(p => p.id === activeItem.postId) : null;
  const activeIndex = activeItem ? queue.findIndex(q => q.id === activeItem.id) + 1 : 0;

  const totalGroups = groups.length;
  const totalSelected = groups.filter(g => g.selected).length;
  const selectedShare = totalGroups > 0 ? Math.round((totalSelected / totalGroups) * 100) : 0;
  const totalQueueItems = queue.length;

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const postedToday = history.filter(
    h => h.status === 'POSTED' && h.postedAt >= startOfDay.getTime()
  ).length;
  const totalPostedHistory = history.filter(h => h.status === 'POSTED').length;

  const totalPending = queue.filter(q => q.status === 'PENDING' || q.status === 'READY').length;
  const totalFailed = queueStats.failed;

  // Queue distribution percentages for the single proportional stacked bar
  const qTotal = queueStats.total || 0;
  const postedPct = qTotal > 0 ? (queueStats.posted / qTotal) * 100 : 0;
  const readyPct = qTotal > 0 ? ((queueStats.ready + queueStats.pending) / qTotal) * 100 : 0;
  const skippedPct = qTotal > 0 ? (queueStats.skipped / qTotal) * 100 : 0;
  const failedPct = qTotal > 0 ? (queueStats.failed / qTotal) * 100 : 0;

  const upcomingItems = queue
    .filter(q => q.status === 'READY' || q.status === 'PENDING' || q.status === 'IN_PROGRESS' || q.status === 'WAITING_FOR_USER')
    .slice(0, 5);

  const recentHistory = history.slice(0, 6);

  return (
    <div className="space-y-6 pb-16">
      {/* Account & Action Header Strip */}
      <Card bodyClassName="p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2 text-xs text-ink-secondary">
              <span
                className={`w-2 h-2 rounded-full flex-shrink-0 ${
                  account?.name ? 'bg-semantic-positive' : 'bg-ink-muted'
                }`}
              />
              <span className="truncate">
                {account?.name ? `Account: ${account.name}` : 'No Facebook session detected'}
              </span>
              {queueState.isRunning && (
                <Badge variant={queueState.isPaused ? 'warning' : 'success'} size="sm">
                  {queueState.isPaused ? 'Paused' : 'Dispatching'}
                </Badge>
              )}
            </div>
            <h1 className="text-xl font-medium text-ink-primary leading-7">
              Sequential posting workspace
            </h1>
            <p className="text-[13px] text-ink-secondary max-w-2xl leading-5">
              Select joined Facebook groups, compose a listing, and step through the queue with manual confirmation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
            <Button
              variant="secondary"
              size="md"
              icon={<Compass size={16} strokeWidth={1.5} />}
              onClick={() => onNavigateTab('groups')}
            >
              My groups
            </Button>
            <Button
              variant="primary"
              size="md"
              icon={<PenSquare size={16} strokeWidth={1.5} />}
              onClick={() => onNavigateTab('composer')}
            >
              Create post
            </Button>
          </div>
        </div>
      </Card>

      {/* 4 Compact Stat Cards — Numbers, Label, and Comparison */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigateTab('groups')}
          className="text-left bg-surface-card hover:bg-surface-raised border border-hairline rounded-xl p-4 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft"
        >
          <div className="text-xs text-ink-secondary">My groups</div>
          <div className="text-[28px] leading-8 font-medium text-ink-primary tabular-nums mt-2">
            {totalGroups}
          </div>
          <div className="text-xs text-ink-muted mt-2 tabular-nums">
            {totalGroups === 0 ? 'Sync from Facebook to load' : `${posts.length} saved drafts`}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('groups')}
          className="text-left bg-surface-card hover:bg-surface-raised border border-hairline rounded-xl p-4 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft"
        >
          <div className="text-xs text-ink-secondary">Selected targets</div>
          <div className="text-[28px] leading-8 font-medium text-accent-text tabular-nums mt-2">
            {totalSelected}
          </div>
          <div className="text-xs text-ink-muted mt-2 tabular-nums">
            {totalGroups > 0 ? `${selectedShare}% of saved groups` : '0% of saved groups'}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('queue')}
          className="text-left bg-surface-card hover:bg-surface-raised border border-hairline rounded-xl p-4 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft"
        >
          <div className="text-xs text-ink-secondary">Queue items</div>
          <div className="text-[28px] leading-8 font-medium text-ink-primary tabular-nums mt-2">
            {totalQueueItems}
          </div>
          <div className="text-xs text-ink-muted mt-2 tabular-nums">
            {totalPending} waiting · {totalFailed} failed
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('history')}
          className="text-left bg-surface-card hover:bg-surface-raised border border-hairline rounded-xl p-4 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft"
        >
          <div className="text-xs text-ink-secondary">Posted today</div>
          <div className="text-[28px] leading-8 font-medium text-semantic-positive tabular-nums mt-2">
            {postedToday}
          </div>
          <div className="text-xs text-ink-muted mt-2 tabular-nums">
            {totalPostedHistory} confirmed all time
          </div>
        </button>
      </div>

      {/* Asymmetric 2-Column Split: Dispatch Session & Queue Breakdown (8) + Recent Activity Ledger (4) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Current Dispatch Session & Queue Breakdown */}
        <Card
          className="lg:col-span-8"
          title="Current posting session"
          subtitle={
            queueState.isRunning
              ? `Item ${activeIndex} of ${queue.length} in active dispatch`
              : totalQueueItems > 0
              ? `${totalPending} queued groups ready to open`
              : 'Idle dispatch desk'
          }
          headerAction={
            queueState.isRunning ? (
              queueState.isPaused ? (
                <Badge variant="warning" size="sm">Paused</Badge>
              ) : (
                <Badge variant="success" size="sm">Active</Badge>
              )
            ) : (
              <Badge variant="default" size="sm" dot={false}>Idle</Badge>
            )
          }
        >
          <div className="space-y-5">
            {activeGroup ? (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-surface-bg border border-hairline">
                  <div className="min-w-0">
                    <div className="text-xs text-ink-muted">Current target group</div>
                    <div className="text-base font-medium text-ink-primary mt-1 truncate">
                      {activeGroup.name}
                    </div>
                    <div className="text-xs font-mono text-ink-muted truncate mt-1">
                      {activeGroup.url}
                    </div>
                    {activePost && (
                      <div className="text-xs text-ink-secondary mt-2 truncate">
                        Post: <span className="text-ink-primary">{activePost.title}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-4 flex-shrink-0">
                    <div className="text-right">
                      <div className="text-xs text-ink-muted">Progress</div>
                      <div className="text-xl font-medium font-mono text-ink-primary tabular-nums mt-0.5">
                        {String(activeIndex).padStart(2, '0')}
                        <span className="text-xs text-ink-muted font-normal">
                          {' '}/ {String(queue.length).padStart(2, '0')}
                        </span>
                      </div>
                    </div>
                    <div className="w-14 h-14 rounded-xl bg-surface-raised border border-hairline flex items-center justify-center font-mono font-medium text-accent-text text-sm tabular-nums">
                      {Math.round((activeIndex / (queue.length || 1)) * 100)}%
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="accent"
                    size="md"
                    icon={<ExternalLink size={15} strokeWidth={1.5} />}
                    onClick={() => onOpenGroupUrl(activeGroup.url)}
                  >
                    Open current group
                  </Button>

                  {queueState.isRunning && !queueState.isPaused && (
                    <Button
                      variant="secondary"
                      size="md"
                      icon={<Pause size={15} strokeWidth={1.5} />}
                      onClick={onPauseQueue}
                    >
                      Pause session
                    </Button>
                  )}

                  {queueState.isRunning && queueState.isPaused && (
                    <Button
                      variant="primary"
                      size="md"
                      icon={<Play size={15} strokeWidth={1.5} />}
                      onClick={onResumeQueue}
                    >
                      Resume session
                    </Button>
                  )}

                  {queueState.isRunning && (
                    <Button
                      variant="danger"
                      size="md"
                      icon={<Square size={15} strokeWidth={1.5} />}
                      onClick={onStopQueue}
                    >
                      Stop session
                    </Button>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-6 rounded-xl bg-surface-bg border border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-sm font-medium text-ink-primary">No active session</div>
                  <p className="text-xs text-ink-secondary leading-5 max-w-md">
                    {totalQueueItems > 0
                      ? `${totalQueueItems} items are waiting in the queue. Start the session to open groups sequentially.`
                      : totalSelected > 0
                      ? `${totalSelected} groups selected. Create a post in the composer to build your queue.`
                      : totalGroups > 0
                      ? 'Select target groups to prepare a posting session.'
                      : 'Discover your joined Facebook groups or import links to begin.'}
                  </p>
                </div>

                <div className="flex-shrink-0">
                  {totalQueueItems > 0 ? (
                    <Button
                      variant="accent"
                      size="md"
                      icon={<Play size={15} strokeWidth={1.5} />}
                      onClick={onStartQueue}
                    >
                      Start session ({totalQueueItems})
                    </Button>
                  ) : totalSelected > 0 ? (
                    <Button
                      variant="accent"
                      size="md"
                      icon={<ArrowRight size={15} strokeWidth={1.5} />}
                      onClick={() => onNavigateTab('composer')}
                    >
                      Open composer ({totalSelected})
                    </Button>
                  ) : (
                    <Button
                      variant="primary"
                      size="md"
                      icon={<Compass size={15} strokeWidth={1.5} />}
                      onClick={() => onNavigateTab('groups')}
                    >
                      {totalGroups > 0 ? 'Select groups' : 'Discover groups'}
                    </Button>
                  )}
                </div>
              </div>
            )}

            {/* Queue Distribution Proportional Bar */}
            <div className="space-y-2.5 pt-2 border-t border-hairline">
              <div className="flex items-center justify-between text-xs">
                <span className="text-ink-secondary">Queue distribution</span>
                <span className="font-mono text-ink-muted tabular-nums">
                  {qTotal} total
                </span>
              </div>

              <div className="h-2 w-full rounded-full bg-surface-bg border border-hairline overflow-hidden flex">
                {qTotal > 0 ? (
                  <>
                    {postedPct > 0 && (
                      <div style={{ width: `${postedPct}%` }} className="bg-semantic-positive h-full" />
                    )}
                    {readyPct > 0 && (
                      <div style={{ width: `${readyPct}%` }} className="bg-accent-soft h-full" />
                    )}
                    {skippedPct > 0 && (
                      <div style={{ width: `${skippedPct}%` }} className="bg-ink-muted h-full" />
                    )}
                    {failedPct > 0 && (
                      <div style={{ width: `${failedPct}%` }} className="bg-semantic-negative h-full" />
                    )}
                  </>
                ) : (
                  <div className="w-full h-full bg-surface-raised/60" />
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-ink-secondary tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-semantic-positive" />
                  <span>Posted {queueStats.posted}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-accent-soft" />
                  <span>Waiting {queueStats.ready + queueStats.pending}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-ink-muted" />
                  <span>Skipped {queueStats.skipped}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-semantic-negative" />
                  <span>Failed {queueStats.failed}</span>
                </span>
              </div>
            </div>

            {/* Upcoming Sequential Queue Rail */}
            {upcomingItems.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-hairline">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-ink-secondary">Next in dispatch rail</span>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('queue')}
                    className="text-accent-text hover:underline font-medium"
                  >
                    View full queue
                  </button>
                </div>
                <div className="divide-y divide-hairline border border-hairline rounded-xl bg-surface-bg overflow-hidden">
                  {upcomingItems.map((item, idx) => {
                    const grp = groups.find(g => g.id === item.groupId);
                    const isCurrent = item.id === queueState.currentItemId;
                    return (
                      <div
                        key={item.id}
                        className={`h-10 px-3 flex items-center justify-between gap-3 text-xs ${
                          isCurrent ? 'bg-accent/10' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="font-mono text-[11px] text-ink-muted tabular-nums w-5 flex-shrink-0">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="text-ink-primary truncate">
                            {grp?.name || item.groupName || 'Facebook group'}
                          </span>
                        </div>
                        <Badge status={item.status} size="sm">
                          {item.status === 'IN_PROGRESS' ? 'Active' : item.status.toLowerCase()}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Right: Narrow Recent Activity Ledger */}
        <Card
          className="lg:col-span-4"
          title="Recent activity"
          subtitle="Confirmed and skipped dispatches"
          headerAction={
            history.length > 0 ? (
              <button
                type="button"
                onClick={() => onNavigateTab('history')}
                className="text-xs text-accent-text hover:underline font-medium"
              >
                All
              </button>
            ) : null
          }
          noPadding
        >
          {recentHistory.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <ListOrdered size={24} strokeWidth={1.5} className="mx-auto text-ink-muted" />
              <div className="text-xs font-medium text-ink-primary">No dispatches logged</div>
              <p className="text-xs text-ink-muted">
                Confirmed group posts appear here with timestamps
              </p>
            </div>
          ) : (
            <div className="divide-y divide-hairline">
              {recentHistory.map(item => (
                <div key={item.id} className="px-5 py-3 flex items-start justify-between gap-3 hover:bg-surface-raised/50 transition-colors duration-150">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span
                      className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${
                        item.status === 'POSTED'
                          ? 'bg-semantic-positive'
                          : item.status === 'FAILED'
                          ? 'bg-semantic-negative'
                          : 'bg-ink-muted'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-ink-primary truncate" title={item.groupName}>
                        {item.groupName}
                      </div>
                      <div className="text-[11px] text-ink-muted truncate mt-0.5" title={item.postTitle}>
                        {item.postTitle}
                      </div>
                    </div>
                  </div>
                  <div className="text-[11px] font-mono text-ink-muted tabular-nums flex-shrink-0">
                    {formatTime(item.postedAt)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
