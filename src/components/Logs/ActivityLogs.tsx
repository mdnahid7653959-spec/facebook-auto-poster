import React, { useState, useMemo } from 'react';
import { LogEntry, LogLevel } from '../../types/log';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { ConfirmModal } from '../common/ConfirmModal';
import {
  Download,
  Trash2,
  Search,
  Terminal,
  RefreshCw,
} from 'lucide-react';
import { formatTime, downloadFile } from '../../utils/helpers';
import { useToast } from '../common/Toast';

interface ActivityLogsProps {
  logs: LogEntry[];
  onClearLogs: () => Promise<void>;
  onRefreshLogs: () => Promise<void>;
}

export const ActivityLogs: React.FC<ActivityLogsProps> = ({
  logs,
  onClearLogs,
  onRefreshLogs,
}) => {
  const toast = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [levelFilter, setLevelFilter] = useState<string>('ALL');
  const [isConfirmClearOpen, setIsConfirmClearOpen] = useState(false);

  const filteredLogs = useMemo(() => {
    return logs.filter(entry => {
      const matchesSearch =
        searchTerm === '' ||
        entry.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.source.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (entry.details && JSON.stringify(entry.details).toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesLevel = levelFilter === 'ALL' || entry.level === levelFilter;

      return matchesSearch && matchesLevel;
    });
  }, [logs, searchTerm, levelFilter]);

  const handleExportLogs = () => {
    const jsonStr = JSON.stringify(logs, null, 2);
    downloadFile(`ai-group-poster-logs-${Date.now()}.json`, jsonStr, 'application/json');
    toast.success('Logs exported');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" icon={<RefreshCw size={14} strokeWidth={1.5} />} onClick={onRefreshLogs}>
            Refresh
          </Button>
          <Button variant="outline" size="sm" icon={<Download size={14} strokeWidth={1.5} />} onClick={handleExportLogs} disabled={logs.length === 0}>
            Export JSON
          </Button>
          <Button variant="danger" size="sm" icon={<Trash2 size={14} strokeWidth={1.5} />} onClick={() => setIsConfirmClearOpen(true)} disabled={logs.length === 0}>
            Clear logs
          </Button>
        </div>

        <div className="text-xs text-ink-secondary tabular-nums">
          Showing <span className="text-ink-primary font-medium">{filteredLogs.length}</span> of{' '}
          <span className="text-ink-primary font-medium">{logs.length}</span> entries
        </div>
      </div>

      <Card bodyClassName="p-4">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search size={14} strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              placeholder="Search logs"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full h-9 bg-surface-bg border border-hairline rounded-lg pl-9 pr-3 text-xs text-ink-primary placeholder-ink-muted focus:outline-none focus:border-accent-soft"
            />
          </div>

          <div className="w-full sm:w-48">
            <select
              value={levelFilter}
              onChange={e => setLevelFilter(e.target.value)}
              className="w-full h-9 bg-surface-bg border border-hairline rounded-lg px-3 text-xs text-ink-primary focus:outline-none focus:border-accent-soft"
            >
              <option value="ALL">All levels</option>
              <option value="INFO">Info</option>
              <option value="SUCCESS">Success</option>
              <option value="WARNING">Warning</option>
              <option value="ERROR">Error</option>
            </select>
          </div>
        </div>
      </Card>

      <div className="bg-surface-deep border border-hairline rounded-xl p-4 font-mono text-xs overflow-hidden">
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-hairline text-ink-secondary text-xs">
          <div className="flex items-center gap-2 font-sans">
            <Terminal size={14} strokeWidth={1.5} className="text-ink-muted" />
            <span className="font-medium text-ink-primary">System activity stream</span>
          </div>
          <span className="text-[11px] font-sans text-ink-muted">Persisted to Chrome storage</span>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="text-center py-14 text-ink-muted font-sans">
            No activity logs recorded yet
          </div>
        ) : (
          <div className="space-y-1 max-h-[520px] overflow-y-auto pr-2">
            {filteredLogs.map(entry => {
              const levelColors: Record<LogLevel, string> = {
                INFO: 'text-accent-text bg-accent/15 border-accent-soft/30',
                SUCCESS: 'text-semantic-positive bg-semantic-positive/10 border-semantic-positive/25',
                WARNING: 'text-semantic-warning bg-semantic-warning/10 border-semantic-warning/25',
                ERROR: 'text-semantic-negative bg-semantic-negative/10 border-semantic-negative/25',
              };

              return (
                <div
                  key={entry.id}
                  className="flex items-start gap-3 p-2 rounded-lg hover:bg-surface-card transition-colors duration-150 text-[11px]"
                >
                  <span className="text-ink-muted flex-shrink-0 tabular-nums">
                    {formatTime(entry.timestamp)}
                  </span>

                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium border flex-shrink-0 ${levelColors[entry.level]}`}>
                    {entry.level}
                  </span>

                  <span className="text-ink-secondary text-[11px] flex-shrink-0">
                    [{entry.source}]
                  </span>

                  <span className="text-ink-primary flex-1 leading-relaxed break-words font-sans text-xs">
                    {entry.message}
                    {entry.details && (
                      <span className="block font-mono text-[11px] text-ink-secondary mt-1 bg-surface-card p-2 rounded border border-hairline">
                        {typeof entry.details === 'string' ? entry.details : JSON.stringify(entry.details)}
                      </span>
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={isConfirmClearOpen}
        onClose={() => setIsConfirmClearOpen(false)}
        onConfirm={async () => {
          await onClearLogs();
          toast.info('Activity logs cleared');
          setIsConfirmClearOpen(false);
        }}
        title="Clear activity logs"
        message="Remove all stored activity log entries?"
        confirmLabel="Clear logs"
      />
    </div>
  );
};
