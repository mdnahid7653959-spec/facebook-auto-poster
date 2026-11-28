import React, { useState, useMemo } from 'react';
import { Group, GroupPrivacy } from '../../types/group';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import {
  ListPlus,
  ClipboardPaste,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Layers,
  Copy,
} from 'lucide-react';
import {
  parseBulkGroupText,
  exportGroupsToJson,
  SAMPLE_10_GROUPS_TEXT,
  SAMPLE_20_GROUPS_TEXT,
} from '../../services/groups/bulk-group-importer';
import { useToast } from '../common/Toast';

export interface BulkAddGroupsModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingGroups: Group[];
  onImportGroups: (groups: Group[]) => Promise<void>;
  onProceedToPost?: (groupIds: string[]) => void;
}

export const BulkAddGroupsModal: React.FC<BulkAddGroupsModalProps> = ({
  isOpen,
  onClose,
  existingGroups,
  onImportGroups,
  onProceedToPost,
}) => {
  const toast = useToast();

  const [inputText, setInputText] = useState('');
  const [category, setCategory] = useState('General');
  const [privacy, setPrivacy] = useState<GroupPrivacy>('PUBLIC');
  const [autoSelect, setAutoSelect] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const summary = useMemo(() => {
    return parseBulkGroupText(inputText, existingGroups, category, privacy, autoSelect);
  }, [inputText, existingGroups, category, privacy, autoSelect]);

  const handleLoadSample10 = () => {
    setInputText(SAMPLE_10_GROUPS_TEXT);
    setCategory('Buy & Sell');
    toast.info('Loaded 10 sample Facebook group templates');
  };

  const handleLoadSample20 = () => {
    setInputText(SAMPLE_20_GROUPS_TEXT);
    setCategory('Marketplace');
    toast.info('Loaded 20 sample Facebook group templates');
  };

  const handlePasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text && text.trim()) {
        setInputText(prev => (prev.trim() ? prev + '\n' + text.trim() : text.trim()));
        toast.success('Pasted links from clipboard');
      } else {
        toast.warning('Clipboard is empty or does not contain text');
      }
    } catch {
      toast.error('Clipboard access denied. Press Ctrl+V to paste directly.');
    }
  };

  const handleClear = () => {
    setInputText('');
  };

  const handleSubmit = async () => {
    const hasNew = summary.groupsToCreate.length > 0;
    const hasUpdates = summary.groupsToUpdate.length > 0;

    if (!hasNew && !hasUpdates) {
      if (summary.duplicateItems.length > 0) {
        toast.info('All groups in the input already exist with identical details');
      } else {
        toast.error('No valid Facebook groups found to add or update');
      }
      return;
    }

    setIsSubmitting(true);
    try {
      await onImportGroups(summary.mergedGroups);
      if (hasNew && hasUpdates) {
        toast.success(`Added ${summary.groupsToCreate.length} groups and updated ${summary.groupsToUpdate.length}`);
      } else if (hasNew) {
        toast.success(`Added ${summary.groupsToCreate.length} groups`);
      } else {
        toast.success(`Updated ${summary.groupsToUpdate.length} existing groups`);
      }

      const createdIds = [
        ...summary.groupsToCreate.map(g => g.id),
        ...summary.groupsToUpdate.map(g => g.id),
      ];
      setInputText('');
      onClose();

      if (onProceedToPost && autoSelect && createdIds.length > 0) {
        onProceedToPost(createdIds);
      }
    } catch (err: any) {
      toast.error('Failed to save groups: ' + (err?.message || String(err)));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Bulk add Facebook groups"
      description="Paste one group URL per line or a JSON export from another device"
      maxWidth="2xl"
    >
      <div className="space-y-4">
        {/* Helper Banner */}
        <div className="p-3 rounded-xl bg-surface-bg border border-hairline text-xs text-ink-secondary leading-5">
          প্রতি লাইনে একটি করে ফেসবুক গ্রুপ লিংক দিন অথবা অন্য ডিভাইস থেকে কপি করা JSON কোড পেস্ট করুন। ডুপ্লিকেট বাদ দিয়ে সব গ্রুপ সেভ হবে।
        </div>

        {/* Quick Presets Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              icon={<Layers size={14} strokeWidth={1.5} />}
              onClick={handleLoadSample10}
            >
              +10 sample
            </Button>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              icon={<Layers size={14} strokeWidth={1.5} />}
              onClick={handleLoadSample20}
            >
              +20 sample
            </Button>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              icon={<ClipboardPaste size={14} strokeWidth={1.5} />}
              onClick={handlePasteFromClipboard}
            >
              Paste clipboard
            </Button>

            {existingGroups.length > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                icon={<Copy size={14} strokeWidth={1.5} />}
                onClick={async () => {
                  const json = exportGroupsToJson(existingGroups);
                  await navigator.clipboard.writeText(json);
                  toast.success(`Copied JSON for ${existingGroups.length} groups`);
                }}
              >
                Copy JSON
              </Button>
            )}
          </div>

          {inputText && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              icon={<Trash2 size={14} strokeWidth={1.5} />}
              onClick={handleClear}
            >
              Clear
            </Button>
          )}
        </div>

        {/* Big Textarea */}
        <div className="relative">
          <textarea
            rows={7}
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            placeholder={`https://www.facebook.com/groups/dhakabuysell/\nhttps://www.facebook.com/groups/bangladeshmarket/\n[\n  { "name": "Dhaka Market", "url": "https://facebook.com/groups/dhakasell" }\n]`}
            className="w-full p-3 bg-surface-bg border border-hairline focus:border-accent-soft rounded-xl text-xs text-ink-primary placeholder-ink-muted font-mono leading-relaxed focus:outline-none transition-colors duration-150"
          />
          <div className="absolute right-3 bottom-3 text-[11px] font-mono text-ink-muted tabular-nums bg-surface-card px-2 py-0.5 rounded border border-hairline">
            {summary.totalLines} lines
          </div>
        </div>

        {/* Category & Options Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-surface-bg p-3 rounded-xl border border-hairline">
          <div>
            <label className="block text-xs font-medium text-ink-secondary mb-1">
              Category
            </label>
            <input
              type="text"
              value={category}
              onChange={e => setCategory(e.target.value)}
              placeholder="Buy & Sell"
              className="w-full h-9 px-3 bg-surface-card border border-hairline rounded-lg text-xs text-ink-primary focus:outline-none focus:border-accent-soft"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-secondary mb-1">
              Privacy
            </label>
            <select
              value={privacy}
              onChange={e => setPrivacy(e.target.value as GroupPrivacy)}
              className="w-full h-9 px-3 bg-surface-card border border-hairline rounded-lg text-xs text-ink-primary focus:outline-none focus:border-accent-soft"
            >
              <option value="PUBLIC">Public group</option>
              <option value="PRIVATE">Private group</option>
            </select>
          </div>

          <div className="flex items-end pb-1.5">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={autoSelect}
                onChange={e => setAutoSelect(e.target.checked)}
                className="w-4 h-4 rounded bg-surface-card border-hairline-strong text-accent focus:ring-0 focus:ring-offset-0"
              />
              <span className="text-xs text-ink-secondary">
                Select after import
              </span>
            </label>
          </div>
        </div>

        {/* Live Analysis Counters */}
        <div className="grid grid-cols-3 gap-3">
          <div className="p-3 rounded-xl bg-surface-bg border border-hairline flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-ink-secondary">
              <CheckCircle2 size={14} strokeWidth={1.5} className="text-semantic-positive" />
              <span>Valid</span>
            </div>
            <span className="text-sm font-medium font-mono text-semantic-positive tabular-nums">
              {summary.validItems.length}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-surface-bg border border-hairline flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-ink-secondary">
              <AlertTriangle size={14} strokeWidth={1.5} className="text-semantic-warning" />
              <span>Duplicates</span>
            </div>
            <span className="text-sm font-medium font-mono text-semantic-warning tabular-nums">
              {summary.duplicateItems.length}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-surface-bg border border-hairline flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-ink-secondary">
              <XCircle size={14} strokeWidth={1.5} className="text-semantic-negative" />
              <span>Invalid</span>
            </div>
            <span className="text-sm font-medium font-mono text-semantic-negative tabular-nums">
              {summary.invalidItems.length}
            </span>
          </div>
        </div>

        {/* Detected Groups Preview List */}
        {summary.validItems.length > 0 && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-ink-secondary">
              <span className="font-medium">
                Preview ({summary.validItems.length})
              </span>
              <span className="text-ink-muted">Scroll to review</span>
            </div>

            <div className="max-h-40 overflow-y-auto p-2 bg-surface-bg rounded-xl border border-hairline divide-y divide-hairline">
              {summary.validItems.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between gap-3 py-2 px-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[11px] font-mono text-ink-muted tabular-nums w-6 flex-shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-xs text-ink-primary truncate">
                      {item.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-[11px] font-mono text-ink-muted truncate max-w-[180px]">
                      {item.cleanUrl}
                    </span>
                    <Badge variant="default" size="sm" dot={false}>
                      {item.category}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Modal Footer */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-hairline">
          <Button variant="secondary" size="md" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>

          <Button
            variant="accent"
            size="md"
            icon={<ListPlus size={16} strokeWidth={1.5} />}
            isLoading={isSubmitting}
            disabled={summary.groupsToCreate.length === 0 && summary.groupsToUpdate.length === 0}
            onClick={handleSubmit}
          >
            {summary.groupsToCreate.length > 0 || summary.groupsToUpdate.length > 0
              ? `Import (${summary.groupsToCreate.length} new, ${summary.groupsToUpdate.length} updates)`
              : 'Add groups'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
