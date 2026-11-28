import React, { useState } from 'react';
import { QueueItem, QueueState, QueueStatistics } from '../../types/queue';
import { Group } from '../../types/group';
import { Post } from '../../types/post';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { Modal } from '../common/Modal';
import {
  Play,
  Pause,
  Square,
  ArrowUp,
  ArrowDown,
  Trash2,
  RotateCcw,
  CheckCircle2,
  SkipForward,
  ExternalLink,
  PlusCircle,
  Search,
} from 'lucide-react';
import { useToast } from '../common/Toast';

interface QueueManagerProps {
  queue: QueueItem[];
  queueState: QueueState;
  queueStats: QueueStatistics;
  groups: Group[];
  posts: Post[];
  onStartQueue: () => void;
  onPauseQueue: () => void;
  onResumeQueue: () => void;
  onStopQueue: () => void;
  onMoveQueueItem: (id: string, direction: 'UP' | 'DOWN') => Promise<void>;
  onMarkPosted: (id: string) => Promise<void>;
  onSkipItem: (id: string) => Promise<void>;
  onRetryItem: (id: string) => Promise<void>;
  onDeleteQueueItem: (id: string) => Promise<void>;
  onClearCompleted: () => Promise<void>;
  onCreateBatchQueue: (groupIds: string[], postId: string) => Promise<void>;
  onOpenGroupUrl: (url: string) => void;
}

export const QueueManager: React.FC<QueueManagerProps> = ({
  queue,
  queueState,
  queueStats,
  groups,
  posts,
  onStartQueue,
  onPauseQueue,
  onResumeQueue,
  onStopQueue,
  onMoveQueueItem,
  onMarkPosted,
  onSkipItem,
  onRetryItem,
  onDeleteQueueItem,
  onClearCompleted,
  onCreateBatchQueue,
  onOpenGroupUrl,
}) => {
  const toast = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [selectedGroupIds, setSelectedGroupIds] = useState<string[]>([]);
  const [selectedPostId, setSelectedPostId] = useState<string>(posts[0]?.id || '');

  const filteredQueue = queue.filter(item => {
    const group = groups.find(g => g.id === item.groupId);
    const post = posts.find(p => p.id === item.postId);

    const matchesSearch =
      searchTerm === '' ||
      (group?.name.toLowerCase().includes(searchTerm.toLowerCase()) ?? false) ||
      (post?.title.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);

    const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleOpenBatchModal = () => {
    setSelectedGroupIds(groups.filter(g => g.enabled).map(g => g.id));
    setSelectedPostId(posts[0]?.id || '');
    setIsBatchModalOpen(true);
  };

  const handleToggleSelectGroup = (id: string) => {
    setSelectedGroupIds(prev =>
      prev.includes(id) ? prev.filter(gId => gId !== id) : [...prev, id]
    );
  };

  const handleSelectAllGroups = () => {
    if (selectedGroupIds.length === groups.length) {
      setSelectedGroupIds([]);
    } else {
      setSelectedGroupIds(groups.map(g => g.id));
    }
  };

  const handleCreateBatch = async () => {
    if (selectedGroupIds.length === 0) {
      toast.error('Select at least one group');
      return;
    }
    if (!selectedPostId) {
      toast.error('Select a post to attach');
      return;
    }

    await onCreateBatchQueue(selectedGroupIds, selectedPostId);
    toast.success(`Added ${selectedGroupIds.length} items to queue`);
    setIsBatchModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Controls Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {queueState.isRunning ? (
            queueState.isPaused ? (
              <Button variant="accent" size="sm" icon={<Play size={14} strokeWidth={1.5} />} onClick={onResumeQueue}>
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
              disabled={queue.length === 0}
            >
              Start queue
            </Button>
          )}

          {queueState.isRunning && (
            <Button variant="danger" size="sm" icon={<Square size={14} strokeWidth={1.5} />} onClick={onStopQueue}>
              Stop queue
            </Button>
          )}

          <Button
            variant="secondary"
            size="sm"
            icon={<PlusCircle size={14} strokeWidth={1.5} />}
            onClick={handleOpenBatchModal}
            disabled={groups.length === 0 || posts.length === 0}
          >
            Add groups
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={onClearCompleted}
            disabled={!queue.some(q => q.status === 'POSTED' || q.status === 'SKIPPED')}
          >
            Clear completed
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs tabular-nums">
          <span className="text-ink-secondary">Total <span className="font-mono text-ink-primary font-medium">{queueStats.total}</span></span>
          <span className="text-ink-secondary">Pending <span className="font-mono text-semantic-warning font-medium">{queueStats.pending}</span></span>
          <span className="text-ink-secondary">Ready <span className="font-mono text-accent-text font-medium">{queueStats.ready}</span></span>
          <span className="text-ink-secondary">Posted <span className="font-mono text-semantic-positive font-medium">{queueStats.posted}</span></span>
          {queueStats.failed > 0 && (
            <span className="text-ink-secondary">Failed <span className="font-mono text-semantic-negative font-medium">{queueStats.failed}</span></span>
          )}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <Card bodyClassName="p-4">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search size={14} strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              placeholder="Search queue"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full h-9 bg-surface-bg border border-hairline rounded-lg pl-9 pr-3 text-xs text-ink-primary placeholder-ink-muted focus:outline-none focus:border-accent-soft"
            />
          </div>

          <div className="w-full sm:w-48">
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="w-full h-9 bg-surface-bg border border-hairline rounded-lg px-3 text-xs text-ink-primary focus:outline-none focus:border-accent-soft"
            >
              <option value="ALL">All statuses</option>
              <option value="READY">Ready</option>
              <option value="PENDING">Pending</option>
              <option value="IN_PROGRESS">In progress</option>
              <option value="WAITING_FOR_USER">Waiting for review</option>
              <option value="POSTED">Posted</option>
              <option value="SKIPPED">Skipped</option>
              <option value="FAILED">Failed</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Queue Table */}
      <Card noPadding>
        {filteredQueue.length === 0 ? (
          <div className="text-center py-14 text-ink-secondary">
            <p className="text-sm font-medium text-ink-primary">Queue is empty</p>
            <p className="text-xs text-ink-muted mt-1">
              {queue.length === 0
                ? 'Select groups and a post to prepare your next posting queue'
                : 'No queue items matched your search or filter'}
            </p>
            {queue.length === 0 && (
              <Button
                variant="primary"
                size="sm"
                className="mt-4"
                icon={<PlusCircle size={14} strokeWidth={1.5} />}
                onClick={handleOpenBatchModal}
                disabled={groups.length === 0 || posts.length === 0}
              >
                Add groups to queue
              </Button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-deep/60 text-ink-muted border-b border-hairline">
                <tr>
                  <th className="py-3 px-4 font-medium w-12 text-center">#</th>
                  <th className="py-3 px-4 font-medium">Target group</th>
                  <th className="py-3 px-4 font-medium">Post attached</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium">Order</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {filteredQueue.map((item, index) => {
                  const group = groups.find(g => g.id === item.groupId);
                  const post = posts.find(p => p.id === item.postId);
                  const isCurrent = queueState.currentItemId === item.id;

                  return (
                    <tr
                      key={item.id}
                      className={`transition-colors duration-150 ${
                        isCurrent
                          ? 'bg-accent/10 border-l-2 border-accent-soft'
                          : 'hover:bg-surface-raised/60'
                      }`}
                    >
                      <td className="py-3 px-4 text-center font-mono text-ink-muted tabular-nums">
                        {String(index + 1).padStart(2, '0')}
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-medium text-ink-primary max-w-[240px] truncate" title={group?.name}>
                          {group ? group.name : item.groupName || 'Unknown group'}
                        </div>
                        <div className="text-[11px] font-mono text-ink-muted max-w-[240px] truncate" title={group?.url}>
                          {group?.url || item.groupUrl}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <span className="text-ink-primary font-medium max-w-[200px] truncate block" title={post?.title}>
                          {post ? post.title : 'Unknown post'}
                        </span>
                        {post?.price && (
                          <span className="text-[11px] font-mono text-semantic-positive tabular-nums">{post.price}</span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <Badge status={item.status} size="sm">
                            {item.status.replace(/_/g, ' ').toLowerCase()}
                          </Badge>
                          {isCurrent && (
                            <span className="text-[11px] font-medium text-accent-text">
                              Current
                            </span>
                          )}
                        </div>
                        {item.errorMessage && (
                          <span className="text-[11px] text-semantic-negative mt-1 block max-w-[180px] truncate" title={item.errorMessage}>
                            {item.errorMessage}
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => onMoveQueueItem(item.id, 'UP')}
                            className="p-1 rounded hover:bg-surface-raised text-ink-muted hover:text-ink-primary disabled:opacity-25"
                            title="Move up"
                          >
                            <ArrowUp size={14} strokeWidth={1.5} />
                          </button>
                          <button
                            type="button"
                            disabled={index === filteredQueue.length - 1}
                            onClick={() => onMoveQueueItem(item.id, 'DOWN')}
                            className="p-1 rounded hover:bg-surface-raised text-ink-muted hover:text-ink-primary disabled:opacity-25"
                            title="Move down"
                          >
                            <ArrowDown size={14} strokeWidth={1.5} />
                          </button>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {group && (
                            <button
                              type="button"
                              onClick={() => onOpenGroupUrl(group.url)}
                              title="Open group tab"
                              className="p-1.5 rounded-md hover:bg-surface-raised text-ink-muted hover:text-ink-primary"
                            >
                              <ExternalLink size={14} strokeWidth={1.5} />
                            </button>
                          )}

                          {item.status !== 'POSTED' && (
                            <button
                              type="button"
                              onClick={() => onMarkPosted(item.id)}
                              title="Mark as posted"
                              className="p-1.5 rounded-md hover:bg-semantic-positive/10 text-semantic-positive"
                            >
                              <CheckCircle2 size={14} strokeWidth={1.5} />
                            </button>
                          )}

                          {item.status !== 'SKIPPED' && item.status !== 'POSTED' && (
                            <button
                              type="button"
                              onClick={() => onSkipItem(item.id)}
                              title="Skip item"
                              className="p-1.5 rounded-md hover:bg-surface-raised text-ink-muted hover:text-semantic-warning"
                            >
                              <SkipForward size={14} strokeWidth={1.5} />
                            </button>
                          )}

                          {item.status === 'FAILED' && (
                            <button
                              type="button"
                              onClick={() => onRetryItem(item.id)}
                              title="Retry item"
                              className="p-1.5 rounded-md hover:bg-surface-raised text-ink-muted hover:text-accent-text"
                            >
                              <RotateCcw size={14} strokeWidth={1.5} />
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => onDeleteQueueItem(item.id)}
                            title="Remove from queue"
                            className="p-1.5 rounded-md hover:bg-semantic-negative/10 text-ink-muted hover:text-semantic-negative"
                          >
                            <Trash2 size={14} strokeWidth={1.5} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        isOpen={isBatchModalOpen}
        onClose={() => setIsBatchModalOpen(false)}
        title="Add groups to queue"
        description="Select target groups and the listing post to queue"
        maxWidth="xl"
      >
        <div className="space-y-4 text-xs">
          <div>
            <label className="block text-ink-secondary font-medium mb-1">Post to attach *</label>
            <select
              value={selectedPostId}
              onChange={e => setSelectedPostId(e.target.value)}
              className="w-full h-9 bg-surface-bg border border-hairline rounded-lg px-3 text-ink-primary focus:outline-none focus:border-accent-soft"
            >
              {posts.map(p => (
                <option key={p.id} value={p.id}>
                  {p.title} ({p.productName})
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-ink-secondary font-medium tabular-nums">
                Target groups ({selectedGroupIds.length} of {groups.length} selected)
              </label>
              <button
                type="button"
                onClick={handleSelectAllGroups}
                className="text-accent-text hover:underline text-xs font-medium"
              >
                {selectedGroupIds.length === groups.length ? 'Deselect all' : 'Select all'}
              </button>
            </div>

            <div className="max-h-60 overflow-y-auto border border-hairline rounded-xl p-2 space-y-1 bg-surface-bg">
              {groups.map(g => (
                <label
                  key={g.id}
                  className="flex items-center justify-between p-2 rounded-lg hover:bg-surface-raised cursor-pointer text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      checked={selectedGroupIds.includes(g.id)}
                      onChange={() => handleToggleSelectGroup(g.id)}
                      className="rounded bg-surface-card border-hairline-strong text-accent focus:ring-0"
                    />
                    <div className="min-w-0">
                      <div className="font-medium text-ink-primary truncate">{g.name}</div>
                      <div className="text-[11px] font-mono text-ink-muted truncate max-w-[260px]">{g.url}</div>
                    </div>
                  </div>
                  <Badge variant="default" size="sm" dot={false}>
                    {g.category}
                  </Badge>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-hairline">
            <Button variant="secondary" size="sm" onClick={() => setIsBatchModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="accent"
              size="sm"
              onClick={handleCreateBatch}
              disabled={selectedGroupIds.length === 0 || !selectedPostId}
            >
              Add {selectedGroupIds.length} groups
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
