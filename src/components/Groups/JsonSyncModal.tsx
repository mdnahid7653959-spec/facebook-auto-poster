import React, { useState, useMemo } from 'react';
import { Group } from '../../types/group';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import {
  Copy,
  Check,
  ClipboardPaste,
  Download,
  CheckCircle2,
  XCircle,
  FileCode2,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import {
  exportGroupsToJson,
  parseBulkGroupText,
} from '../../services/groups/bulk-group-importer';
import { downloadFile } from '../../utils/helpers';
import { useToast } from '../common/Toast';

export interface JsonSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  groups: Group[];
  accountName?: string;
  onImportGroups: (groups: Group[]) => Promise<void>;
  onReplaceAllGroups?: (groups: Group[]) => Promise<void>;
}

export const JsonSyncModal: React.FC<JsonSyncModalProps> = ({
  isOpen,
  onClose,
  groups,
  accountName,
  onImportGroups,
  onReplaceAllGroups,
}) => {
  const toast = useToast();

  const [activeTab, setActiveTab] = useState<'copy' | 'paste'>('copy');
  const [pasteText, setPasteText] = useState('');
  const [copied, setCopied] = useState(false);
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [isImporting, setIsImporting] = useState(false);

  const exportedJson = useMemo(() => {
    return exportGroupsToJson(groups, accountName, 'pretty');
  }, [groups, accountName]);

  const parsedSummary = useMemo(() => {
    return parseBulkGroupText(pasteText, importMode === 'merge' ? groups : []);
  }, [pasteText, groups, importMode]);

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(exportedJson);
      setCopied(true);
      toast.success(`Copied ${groups.length} groups JSON`);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error('Copy failed. Select the text box and press Ctrl+C.');
    }
  };

  const handleDownloadJson = () => {
    if (groups.length === 0) {
      toast.warning('No groups to download');
      return;
    }
    downloadFile(`facebook_groups_${Date.now()}.json`, exportedJson, 'application/json');
    toast.success('Downloaded group JSON file');
  };

  const handlePasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text && text.trim()) {
        setPasteText(text.trim());
        toast.success('Pasted JSON from clipboard');
      } else {
        toast.warning('Clipboard is empty');
      }
    } catch {
      toast.error('Clipboard access denied. Press Ctrl+V directly.');
    }
  };

  const handleApplyImport = async () => {
    const hasNew = parsedSummary.groupsToCreate.length > 0;
    const hasUpdates = parsedSummary.groupsToUpdate.length > 0;

    if (!hasNew && !hasUpdates && importMode === 'merge') {
      toast.info('All groups in the pasted JSON are already up to date');
      return;
    }

    if (parsedSummary.validItems.length === 0 && importMode === 'replace') {
      toast.error('No valid groups found in the pasted JSON');
      return;
    }

    setIsImporting(true);
    try {
      if (importMode === 'replace' && onReplaceAllGroups) {
        await onReplaceAllGroups(parsedSummary.groupsToCreate);
        toast.success(`Replaced groups with ${parsedSummary.groupsToCreate.length} imported entries`);
      } else {
        if (onReplaceAllGroups) {
          await onReplaceAllGroups(parsedSummary.mergedGroups);
        } else {
          await onImportGroups(parsedSummary.mergedGroups);
        }

        if (hasNew && hasUpdates) {
          toast.success(`Added ${parsedSummary.groupsToCreate.length} and updated ${parsedSummary.groupsToUpdate.length} groups`);
        } else if (hasNew) {
          toast.success(`Added ${parsedSummary.groupsToCreate.length} groups`);
        } else {
          toast.success(`Updated ${parsedSummary.groupsToUpdate.length} groups`);
        }
      }
      setPasteText('');
      onClose();
    } catch (err: any) {
      toast.error('Import failed: ' + (err?.message || String(err)));
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Cross-device group transfer"
      description="Export your saved groups as JSON or import a snapshot from another device"
      maxWidth="2xl"
    >
      <div className="space-y-4">
        {/* Navigation Tabs */}
        <div className="flex border-b border-hairline -mx-6 px-6">
          <button
            type="button"
            onClick={() => setActiveTab('copy')}
            className={`flex-1 h-10 text-xs font-medium flex items-center justify-center gap-2 border-b-2 transition-colors duration-150 ${
              activeTab === 'copy'
                ? 'border-accent-soft text-ink-primary'
                : 'border-transparent text-ink-muted hover:text-ink-secondary'
            }`}
          >
            <Copy size={14} strokeWidth={1.5} />
            <span>Export JSON ({groups.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('paste')}
            className={`flex-1 h-10 text-xs font-medium flex items-center justify-center gap-2 border-b-2 transition-colors duration-150 ${
              activeTab === 'paste'
                ? 'border-accent-soft text-ink-primary'
                : 'border-transparent text-ink-muted hover:text-ink-secondary'
            }`}
          >
            <ClipboardPaste size={14} strokeWidth={1.5} />
            <span>Import JSON</span>
          </button>
        </div>

        {activeTab === 'copy' && (
          <div className="space-y-4">
            <div className="p-3 rounded-xl bg-surface-bg border border-hairline text-xs text-ink-secondary leading-5">
              এই কোডটি কপি করে অন্য ডিভাইসের এক্সটেনশনে Import JSON ট্যাবে পেস্ট করলে সব গ্রুপ যুক্ত হয়ে যাবে।
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-medium text-ink-primary">
                <FileCode2 size={14} strokeWidth={1.5} className="text-ink-secondary" />
                <span>Group export payload</span>
                <Badge variant="default" size="sm" dot={false}>
                  {groups.length} groups
                </Badge>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  icon={<Download size={14} strokeWidth={1.5} />}
                  onClick={handleDownloadJson}
                  disabled={groups.length === 0}
                >
                  Download .json
                </Button>

                <Button
                  variant={copied ? 'success' : 'primary'}
                  size="sm"
                  icon={copied ? <Check size={14} strokeWidth={1.5} /> : <Copy size={14} strokeWidth={1.5} />}
                  onClick={handleCopyJson}
                  disabled={groups.length === 0}
                >
                  {copied ? 'Copied' : 'Copy JSON'}
                </Button>
              </div>
            </div>

            <textarea
              readOnly
              rows={9}
              value={groups.length > 0 ? exportedJson : '// No groups available to export'}
              onClick={e => (e.target as HTMLTextAreaElement).select()}
              className="w-full p-3 bg-surface-bg border border-hairline rounded-xl font-mono text-[11px] text-ink-secondary leading-relaxed focus:outline-none focus:border-accent-soft select-all cursor-text"
            />
          </div>
        )}

        {activeTab === 'paste' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-ink-secondary">
                অন্য ডিভাইসের JSON কোড পেস্ট করুন
              </span>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                icon={<ClipboardPaste size={14} strokeWidth={1.5} />}
                onClick={handlePasteFromClipboard}
              >
                Paste clipboard
              </Button>
            </div>

            <textarea
              rows={7}
              value={pasteText}
              onChange={e => setPasteText(e.target.value)}
              placeholder={`{\n  "version": "1.0.0",\n  "groups": [\n    { "name": "Dhaka Market", "url": "https://facebook.com/groups/dhakasell" }\n  ]\n}`}
              className="w-full p-3 bg-surface-bg border border-hairline focus:border-accent-soft rounded-xl font-mono text-xs text-ink-primary placeholder-ink-muted leading-relaxed focus:outline-none"
            />

            {pasteText.trim() && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="p-2.5 rounded-xl bg-surface-bg border border-hairline text-center">
                  <div className="flex items-center justify-center gap-1 text-[11px] text-ink-secondary">
                    <CheckCircle2 size={12} strokeWidth={1.5} className="text-semantic-positive" />
                    <span>New</span>
                  </div>
                  <div className="text-base font-medium font-mono text-semantic-positive tabular-nums mt-0.5">
                    {parsedSummary.groupsToCreate.length}
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-surface-bg border border-hairline text-center">
                  <div className="flex items-center justify-center gap-1 text-[11px] text-ink-secondary">
                    <RefreshCw size={12} strokeWidth={1.5} className="text-accent-text" />
                    <span>Updates</span>
                  </div>
                  <div className="text-base font-medium font-mono text-accent-text tabular-nums mt-0.5">
                    {parsedSummary.groupsToUpdate.length}
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-surface-bg border border-hairline text-center">
                  <div className="flex items-center justify-center gap-1 text-[11px] text-ink-secondary">
                    <Check size={12} strokeWidth={1.5} className="text-ink-muted" />
                    <span>Identical</span>
                  </div>
                  <div className="text-base font-medium font-mono text-ink-secondary tabular-nums mt-0.5">
                    {Math.max(0, parsedSummary.duplicateItems.length - parsedSummary.groupsToUpdate.length)}
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-surface-bg border border-hairline text-center">
                  <div className="flex items-center justify-center gap-1 text-[11px] text-ink-secondary">
                    <XCircle size={12} strokeWidth={1.5} className="text-semantic-negative" />
                    <span>Invalid</span>
                  </div>
                  <div className="text-base font-medium font-mono text-semantic-negative tabular-nums mt-0.5">
                    {parsedSummary.invalidItems.length}
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-4 text-xs text-ink-secondary">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="importMode"
                  value="merge"
                  checked={importMode === 'merge'}
                  onChange={() => setImportMode('merge')}
                  className="text-accent focus:ring-0"
                />
                <span>Merge and update existing</span>
              </label>

              {onReplaceAllGroups && (
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="importMode"
                    value="replace"
                    checked={importMode === 'replace'}
                    onChange={() => setImportMode('replace')}
                    className="text-semantic-negative focus:ring-0"
                  />
                  <span className="text-semantic-negative">Replace all groups</span>
                </label>
              )}
            </div>

            {(parsedSummary.groupsToCreate.length > 0 || parsedSummary.groupsToUpdate.length > 0) && (
              <div className="space-y-1.5">
                <div className="text-xs text-ink-secondary flex items-center justify-between">
                  <span>Detected changes</span>
                  <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                    {parsedSummary.groupsToCreate.length} new · {parsedSummary.groupsToUpdate.length} updating
                  </span>
                </div>
                <div className="max-h-36 overflow-y-auto p-2 bg-surface-bg rounded-xl border border-hairline divide-y divide-hairline">
                  {parsedSummary.groupsToCreate.map((item, idx) => (
                    <div key={`new-${idx}`} className="flex items-center justify-between gap-3 py-1.5 px-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[10px] font-mono text-semantic-positive bg-semantic-positive/10 px-1.5 py-0.5 rounded">
                          New
                        </span>
                        <span className="text-xs text-ink-primary truncate">{item.name}</span>
                      </div>
                      <span className="text-[11px] font-mono text-ink-muted truncate max-w-[170px]">
                        {item.url}
                      </span>
                    </div>
                  ))}

                  {parsedSummary.groupsToUpdate.map((item, idx) => (
                    <div key={`upd-${idx}`} className="flex items-center justify-between gap-3 py-1.5 px-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[10px] font-mono text-accent-text bg-accent/15 px-1.5 py-0.5 rounded">
                          Update
                        </span>
                        <span className="text-xs text-ink-primary truncate">{item.name}</span>
                      </div>
                      <span className="text-[11px] font-mono text-ink-muted truncate max-w-[170px]">
                        {item.url}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <Button
              variant="accent"
              size="md"
              icon={<ArrowRight size={16} strokeWidth={1.5} />}
              isLoading={isImporting}
              disabled={
                importMode === 'merge'
                  ? parsedSummary.groupsToCreate.length === 0 && parsedSummary.groupsToUpdate.length === 0
                  : parsedSummary.validItems.length === 0
              }
              onClick={handleApplyImport}
              className="w-full"
            >
              {parsedSummary.groupsToCreate.length > 0 || parsedSummary.groupsToUpdate.length > 0
                ? `Import (${parsedSummary.groupsToCreate.length} new, ${parsedSummary.groupsToUpdate.length} updates)`
                : 'Import groups from JSON'}
            </Button>
          </div>
        )}

        <div className="flex justify-end pt-3 border-t border-hairline">
          <Button variant="secondary" size="sm" onClick={onClose} disabled={isImporting}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
};
