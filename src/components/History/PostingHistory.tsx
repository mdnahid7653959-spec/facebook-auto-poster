import React, { useState, useMemo } from 'react';
import { HistoryRecord } from '../../types/history';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { ConfirmModal } from '../common/ConfirmModal';
import {
  Download,
  Trash2,
  Search,
  ExternalLink,
} from 'lucide-react';
import { formatDate, formatTime, downloadFile } from '../../utils/helpers';
import { exportHistoryToCsv } from '../../services/csv/csv-parser';
import { useToast } from '../common/Toast';

interface PostingHistoryProps {
  history: HistoryRecord[];
  onClearHistory: () => Promise<void>;
  onOpenGroupUrl: (url: string) => void;
}

export const PostingHistory: React.FC<PostingHistoryProps> = ({
  history,
  onClearHistory,
  onOpenGroupUrl,
}) => {
  const toast = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [isConfirmClearOpen, setIsConfirmClearOpen] = useState(false);

  const filteredHistory = useMemo(() => {
    return history.filter(item => {
      const matchesSearch =
        searchTerm === '' ||
        item.groupName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.postTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.notes && item.notes.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [history, searchTerm, statusFilter]);

  const handleExportCsv = () => {
    const csvData = exportHistoryToCsv(history);
    downloadFile(`ai-group-poster-history-${Date.now()}.csv`, csvData, 'text/csv');
    toast.success('History exported as CSV');
  };

  const handleExportJson = () => {
    const jsonData = JSON.stringify(history, null, 2);
    downloadFile(`ai-group-poster-history-${Date.now()}.json`, jsonData, 'application/json');
    toast.success('History exported as JSON');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" icon={<Download size={14} strokeWidth={1.5} />} onClick={handleExportCsv} disabled={history.length === 0}>
            Export CSV
          </Button>
          <Button variant="outline" size="sm" icon={<Download size={14} strokeWidth={1.5} />} onClick={handleExportJson} disabled={history.length === 0}>
            Export JSON
          </Button>
          <Button variant="danger" size="sm" icon={<Trash2 size={14} strokeWidth={1.5} />} onClick={() => setIsConfirmClearOpen(true)} disabled={history.length === 0}>
            Clear history
          </Button>
        </div>

        <div className="text-xs text-ink-secondary tabular-nums">
          Showing <span className="text-ink-primary font-medium">{filteredHistory.length}</span> of{' '}
          <span className="text-ink-primary font-medium">{history.length}</span> records
        </div>
      </div>

      <Card bodyClassName="p-4">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search size={14} strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              placeholder="Search history"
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
              <option value="POSTED">Posted</option>
              <option value="SKIPPED">Skipped</option>
              <option value="FAILED">Failed</option>
            </select>
          </div>
        </div>
      </Card>

      <Card noPadding>
        {filteredHistory.length === 0 ? (
          <div className="text-center py-14 text-ink-secondary">
            <p className="text-sm font-medium text-ink-primary">No posting history</p>
            <p className="text-xs text-ink-muted mt-1">
              {history.length === 0
                ? 'Confirmed group posts and skips will be logged here'
                : 'No records matched your search or status filter'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-deep/60 text-ink-muted border-b border-hairline">
                <tr>
                  <th className="py-3 px-4 font-medium">Timestamp</th>
                  <th className="py-3 px-4 font-medium">Target group</th>
                  <th className="py-3 px-4 font-medium">Post title</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium">Notes</th>
                  <th className="py-3 px-4 font-medium text-right">Link</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {filteredHistory.map(record => (
                  <tr key={record.id} className="hover:bg-surface-raised/60 transition-colors duration-150">
                    <td className="py-3 px-4 text-ink-secondary font-mono tabular-nums">
                      <div>{formatDate(record.postedAt)}</div>
                      <div className="text-[11px] text-ink-muted">{formatTime(record.postedAt)}</div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-medium text-ink-primary max-w-[200px] truncate" title={record.groupName}>
                        {record.groupName}
                      </div>
                      <div className="text-[11px] font-mono text-ink-muted max-w-[200px] truncate">{record.groupUrl}</div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="text-ink-primary font-medium max-w-[200px] truncate" title={record.postTitle}>
                        {record.postTitle}
                      </div>
                      {record.productName && (
                        <div className="text-[11px] text-ink-muted">{record.productName}</div>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      <Badge status={record.status} size="sm">
                        {record.status.charAt(0) + record.status.slice(1).toLowerCase()}
                      </Badge>
                    </td>

                    <td className="py-3 px-4 text-ink-secondary max-w-[240px] truncate" title={record.notes}>
                      {record.notes || '—'}
                    </td>

                    <td className="py-3 px-4 text-right">
                      {record.groupUrl && (
                        <button
                          type="button"
                          onClick={() => onOpenGroupUrl(record.groupUrl)}
                          title="Open Facebook group"
                          className="px-2 py-1 rounded-md hover:bg-surface-raised text-ink-secondary hover:text-ink-primary inline-flex items-center gap-1 transition-colors duration-150"
                        >
                          <span>Visit</span>
                          <ExternalLink size={12} strokeWidth={1.5} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <ConfirmModal
        isOpen={isConfirmClearOpen}
        onClose={() => setIsConfirmClearOpen(false)}
        onConfirm={async () => {
          await onClearHistory();
          toast.info('Posting history cleared');
          setIsConfirmClearOpen(false);
        }}
        title="Clear posting history"
        message="Permanently clear all posting history records? This cannot be undone."
        confirmLabel="Clear history"
      />
    </div>
  );
};
