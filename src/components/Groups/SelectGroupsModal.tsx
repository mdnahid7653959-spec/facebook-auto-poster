import React, { useState, useEffect, useRef } from 'react';
import { Group } from '../../types/group';
import {
  Users,
  RefreshCw,
  Search,
  Check,
  CheckCircle2,
  X,
  ListPlus,
  Layers,
  ClipboardPaste,
  Copy,
  Globe,
} from 'lucide-react';
import { getDiscoveryProgress } from '../../services/facebook/discovery-manager';
import {
  getFacebookAccount,
  setGroups,
  getAllSavedGroups,
  getAvailableAccountsList,
  mergeAllAccountsIntoActiveList,
  getGroups,
  resetAllGroupSelections,
} from '../../services/storage/chrome-storage';
import { useToast } from '../common/Toast';
import { generateId, matchesGroupSearch } from '../../utils/helpers';
import { UpdateModal } from '../common/UpdateModal';
import {
  parseBulkGroupText,
  exportGroupsToJson,
  SAMPLE_10_GROUPS_TEXT,
  SAMPLE_20_GROUPS_TEXT,
} from '../../services/groups/bulk-group-importer';

export interface SelectGroupsModalProps {
  isOpen: boolean;
  onClose: () => void;
  groups: Group[];
  selectedGroupIds?: string[];
  onConfirm: (selectedGroups: Group[]) => void;
  onSaveGroups?: (updatedGroups: Group[]) => Promise<void>;
  onOpenGroupUrl?: (url: string) => void;
}

export const SelectGroupsModal: React.FC<SelectGroupsModalProps> = ({
  isOpen,
  onClose,
  groups,
  selectedGroupIds: initialSelectedIds = [],
  onConfirm,
  onSaveGroups,
}) => {
  const toast = useToast();

  const [activeTab, setActiveTab] = useState<'my-groups' | 'import-links'>('my-groups');
  const [searchTerm, setSearchTerm] = useState('');
  const [customBatchCount, setCustomBatchCount] = useState<string>('10');
  const [selectedIdsOrder, setSelectedIdsOrder] = useState<string[]>([]);
  const [visibleLimit, setVisibleLimit] = useState<number>(60);
  const hasInitializedSelection = useRef(false);

  useEffect(() => {
    setVisibleLimit(60);
  }, [searchTerm]);

  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  const [foundCount, setFoundCount] = useState<number>(0);
  const [importText, setImportText] = useState('');
  const [importCategory, setImportCategory] = useState('Imported');
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);

  const [availableAccounts, setAvailableAccounts] = useState<Array<{ key: string; name: string; count: number }>>([]);
  const [selectedAccountFilter, setSelectedAccountFilter] = useState<string>('all');
  const [modalGroups, setModalGroups] = useState<Group[]>(groups);

  useEffect(() => {
    if (isOpen) {
      getAvailableAccountsList().then(list => setAvailableAccounts(list));
      getAllSavedGroups().then(all => {
        if (all.length >= groups.length && all.length > 0) {
          setModalGroups(all);
        } else {
          setModalGroups(groups);
        }
      });
    }
  }, [isOpen, groups]);

  useEffect(() => {
    if (isOpen && !hasInitializedSelection.current) {
      hasInitializedSelection.current = true;
      if (initialSelectedIds && initialSelectedIds.length > 0 && initialSelectedIds.length <= 100) {
        setSelectedIdsOrder(initialSelectedIds);
      } else {
        setSelectedIdsOrder([]);
      }
    }
    if (!isOpen) {
      hasInitializedSelection.current = false;
    }
  }, [isOpen, initialSelectedIds]);

  const handleAccountFilterChange = async (key: string) => {
    setSelectedAccountFilter(key);
    if (key === 'all') {
      const all = await getAllSavedGroups();
      setModalGroups(all.length >= groups.length ? all : groups);
    } else {
      const accG = await getGroups(key);
      setModalGroups(accG);
    }
  };

  const handleMergeAllAccounts = async () => {
    const res = await mergeAllAccountsIntoActiveList();
    if (onSaveGroups) {
      await onSaveGroups(res.totalGroups);
    }
    setModalGroups(res.totalGroups);
    setSelectedAccountFilter('all');
    toast.success(`Merged ${res.mergedCount} groups from all accounts`);
  };

  useEffect(() => {
    getDiscoveryProgress().then(dp => {
      if (dp.state === 'DISCOVERING') {
        setIsSyncing(true);
        setFoundCount(dp.foundCount);
      }
      if (dp.lastDiscoveredAt) {
        setLastSyncedAt(dp.lastDiscoveredAt);
      }
    });

    getFacebookAccount().then(acc => {
      if (acc?.lastSyncedAt) {
        setLastSyncedAt(acc.lastSyncedAt);
      }
    });

    if (typeof chrome !== 'undefined' && chrome.runtime?.onMessage) {
      const listener = (message: any) => {
        if (message?.type === 'GROUP_DISCOVERY_PROGRESS') {
          const payload = message.payload || {};
          setIsSyncing(true);
          setFoundCount(payload.foundCount || 0);
        } else if (message?.type === 'GROUP_BATCH_DISCOVERED') {
          const payload = message.payload || {};
          setFoundCount(payload.verifiedCount || 0);
        }
      };
      chrome.runtime.onMessage.addListener(listener);
      return () => chrome.runtime.onMessage.removeListener(listener);
    }
  }, []);

  if (!isOpen) return null;

  const handleStartSync = () => {
    setIsSyncing(true);
    setFoundCount(0);

    if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
      chrome.runtime.sendMessage({ type: 'START_GROUP_DISCOVERY' }, (response: any) => {
        setIsSyncing(false);
        setLastSyncedAt(Date.now());
        if (chrome.runtime.lastError) {
          toast.error(`Sync error: ${chrome.runtime.lastError.message}`);
        } else if (response?.success) {
          const count = response.progress?.foundCount || response.progress?.groups?.length || 0;
          toast.success(`Synced ${count} Facebook groups`);
        } else if (response && !response.success) {
          toast.warning(response.error || 'Ensure Facebook is open and signed in');
        }
      });
    } else {
      setTimeout(() => {
        setIsSyncing(false);
        setLastSyncedAt(Date.now());
        toast.info('Simulated sync complete in browser environment');
      }, 2500);
    }
  };

  const handleCancelSync = () => {
    if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
      chrome.runtime.sendMessage({ type: 'CANCEL_GROUP_DISCOVERY' });
    }
    setIsSyncing(false);
    toast.info('Sync cancelled');
  };

  const handleToggleSelect = (groupId: string) => {
    setSelectedIdsOrder(prev => {
      if (prev.includes(groupId)) {
        return prev.filter(id => id !== groupId);
      }
      return [...prev, groupId];
    });
  };

  const filteredGroups = modalGroups.filter(g => matchesGroupSearch(g, searchTerm));
  const selectedCount = selectedIdsOrder.length;

  const handleSelectAll = () => {
    const allFilteredIds = filteredGroups.map(g => g.id);
    setSelectedIdsOrder(prev => {
      const set = new Set(prev);
      allFilteredIds.forEach(id => set.add(id));
      return Array.from(set);
    });
  };

  const handleClearAll = async () => {
    setSelectedIdsOrder([]);
    await resetAllGroupSelections();
    if (onSaveGroups) {
      const unselected = modalGroups.map(g => ({ ...g, selected: false }));
      await onSaveGroups(unselected);
    }
    toast.info('Selection cleared');
  };

  const handleSelectBatch = (count: number, append: boolean = false) => {
    if (isNaN(count) || count <= 0) {
      toast.warning('Enter a valid group count');
      return;
    }
    const num = Math.min(count, filteredGroups.length);
    if (num === 0) {
      toast.warning('No groups match current search');
      return;
    }
    const ids = filteredGroups.slice(0, num).map(g => g.id);
    if (append) {
      setSelectedIdsOrder(prev => Array.from(new Set([...prev, ...ids])));
    } else {
      setSelectedIdsOrder(ids);
    }
    toast.success(`Selected ${ids.length} groups`);
  };

  const handleConfirm = async () => {
    const orderedGroups: Group[] = [];
    selectedIdsOrder.forEach(id => {
      const found = modalGroups.find(g => g.id === id);
      if (found) orderedGroups.push(found);
    });

    if (onSaveGroups) {
      const updated = modalGroups.map(g => ({
        ...g,
        selected: selectedIdsOrder.includes(g.id),
      }));
      await onSaveGroups(updated);
    }

    onConfirm(orderedGroups);
    onClose();
  };

  const handleSaveAsList = async () => {
    if (selectedCount === 0) {
      toast.warning('Select at least one group first');
      return;
    }
    const name = window.prompt('Enter a name for this group preset:', 'Target groups');
    if (!name || !name.trim()) return;

    try {
      if (typeof chrome !== 'undefined' && chrome.storage?.local) {
        const key = 'agp_saved_group_lists';
        chrome.storage.local.get([key], res => {
          const lists = res[key] || [];
          lists.push({
            id: generateId('list'),
            name: name.trim(),
            groupIds: selectedIdsOrder,
            createdAt: Date.now(),
          });
          chrome.storage.local.set({ [key]: lists }, () => {
            toast.success(`Saved list "${name.trim()}" (${selectedCount} groups)`);
          });
        });
      } else {
        toast.success(`Saved list "${name.trim()}" (${selectedCount} groups)`);
      }
    } catch {
      toast.success('List saved');
    }
  };

  const handleImportLinks = async () => {
    if (!importText.trim()) {
      toast.warning('Enter Facebook group links or JSON');
      return;
    }

    const summary = parseBulkGroupText(importText, groups, importCategory, 'PUBLIC', true);
    if (summary.groupsToCreate.length === 0 && summary.groupsToUpdate.length === 0) {
      if (summary.duplicateItems.length > 0) {
        toast.info(`All ${summary.duplicateItems.length} groups already exist`);
      } else {
        toast.warning('No valid Facebook groups found in pasted text');
      }
      return;
    }

    const updated = summary.mergedGroups;
    if (onSaveGroups) {
      await onSaveGroups(updated);
    } else {
      await setGroups(updated);
    }

    const affectedIds = [
      ...summary.groupsToCreate.map(g => g.id),
      ...summary.groupsToUpdate.map(g => g.id),
    ];
    setSelectedIdsOrder(prev => [...affectedIds, ...prev.filter(id => !affectedIds.includes(id))]);

    if (summary.groupsToCreate.length > 0 && summary.groupsToUpdate.length > 0) {
      toast.success(`Added ${summary.groupsToCreate.length} and updated ${summary.groupsToUpdate.length} groups`);
    } else if (summary.groupsToCreate.length > 0) {
      toast.success(`Imported ${summary.groupsToCreate.length} groups`);
    } else {
      toast.success(`Updated ${summary.groupsToUpdate.length} groups`);
    }

    setImportText('');
    setActiveTab('my-groups');
  };

  const formattedLastSynced = lastSyncedAt
    ? new Date(lastSyncedAt).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      })
    : null;

  return (
    <div className="fixed inset-0 z-[100000] flex items-center justify-center bg-black/75 p-4 animate-fadeIn">
      <div className="w-full max-w-[420px] bg-surface-card text-ink-primary rounded-2xl shadow-panel border border-hairline-strong overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-hairline">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-medium text-ink-primary">
              Select groups
            </h2>
            <button
              type="button"
              onClick={() => setIsUpdateModalOpen(true)}
              className="h-6 flex items-center gap-1 px-2 text-[11px] font-medium rounded-md border border-hairline bg-surface-raised text-ink-secondary hover:text-ink-primary transition-colors duration-150"
              title="Extension update and reload"
            >
              <RefreshCw size={11} strokeWidth={1.5} />
              <span>Update</span>
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close selector"
            className="p-1.5 rounded-lg text-ink-muted hover:text-ink-primary hover:bg-surface-raised transition-colors duration-150"
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>

        {/* Tabs Bar */}
        <div className="flex border-b border-hairline px-4">
          <button
            type="button"
            onClick={() => setActiveTab('my-groups')}
            className={`flex-1 h-10 text-xs font-medium flex items-center justify-center gap-2 border-b-2 transition-colors duration-150 ${
              activeTab === 'my-groups'
                ? 'border-accent-soft text-ink-primary'
                : 'border-transparent text-ink-muted hover:text-ink-secondary'
            }`}
          >
            <Users size={14} strokeWidth={1.5} />
            <span>My groups</span>
            <span className="font-mono text-[11px] text-ink-muted tabular-nums">
              {modalGroups.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('import-links')}
            className={`flex-1 h-10 text-xs font-medium flex items-center justify-center gap-2 border-b-2 transition-colors duration-150 ${
              activeTab === 'import-links'
                ? 'border-accent-soft text-ink-primary'
                : 'border-transparent text-ink-muted hover:text-ink-secondary'
            }`}
          >
            <ListPlus size={14} strokeWidth={1.5} />
            <span>Bulk import</span>
          </button>
        </div>

        {activeTab === 'my-groups' && (
          <div className="p-4 flex-1 overflow-y-auto space-y-3">
            {/* Joined Groups Summary */}
            <div className="flex items-center justify-between p-3 bg-surface-bg border border-hairline rounded-xl">
              <div className="min-w-0">
                <div className="text-xs font-medium text-ink-primary truncate tabular-nums">
                  {modalGroups.length} saved groups
                </div>
                <div className="text-[11px] text-ink-muted mt-0.5">
                  {formattedLastSynced ? `Last synced ${formattedLastSynced}` : 'Ready for sequential queue'}
                </div>
              </div>
              <span
                className={`font-mono text-[11px] tabular-nums px-2 py-0.5 rounded-md border flex-shrink-0 ${
                  selectedCount > 0
                    ? 'bg-accent/15 text-accent-text border-accent-soft/30'
                    : 'bg-surface-raised text-ink-muted border-hairline'
                }`}
              >
                {selectedCount} selected
              </span>
            </div>

            {/* Multi-Account Selector Bar */}
            {availableAccounts.length > 1 && (
              <div className="flex items-center justify-between p-2.5 bg-surface-bg border border-hairline rounded-xl text-xs gap-2">
                <div className="flex items-center gap-1.5 flex-wrap flex-1 min-w-0">
                  <Globe size={14} strokeWidth={1.5} className="text-ink-muted flex-shrink-0" />
                  <button
                    type="button"
                    onClick={() => handleAccountFilterChange('all')}
                    className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors duration-150 ${
                      selectedAccountFilter === 'all'
                        ? 'bg-accent text-white'
                        : 'bg-surface-raised text-ink-secondary hover:text-ink-primary'
                    }`}
                  >
                    All ({modalGroups.length})
                  </button>
                  {availableAccounts.map(acc => (
                    <button
                      key={acc.key}
                      type="button"
                      onClick={() => handleAccountFilterChange(acc.key)}
                      className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors duration-150 truncate max-w-[130px] ${
                        selectedAccountFilter === acc.key
                          ? 'bg-accent text-white'
                          : 'bg-surface-raised text-ink-secondary hover:text-ink-primary'
                      }`}
                      title={acc.name}
                    >
                      {acc.name} ({acc.count})
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleMergeAllAccounts}
                  className="px-2.5 py-1 bg-surface-raised hover:bg-surface-hover border border-hairline text-ink-primary font-medium rounded-md transition-colors duration-150 flex items-center gap-1 text-[11px] flex-shrink-0"
                >
                  <Layers size={12} strokeWidth={1.5} />
                  <span>Merge</span>
                </button>
              </div>
            )}

            {/* Sync Button */}
            <button
              type="button"
              onClick={isSyncing ? handleCancelSync : handleStartSync}
              className="w-full h-9 px-4 rounded-lg font-medium text-xs text-white bg-accent hover:bg-accent-hover flex items-center justify-center gap-2 transition-colors duration-150"
            >
              <RefreshCw size={14} strokeWidth={1.5} className={isSyncing ? 'animate-spin' : ''} />
              <span>{isSyncing ? 'Cancel sync' : 'Sync from Facebook'}</span>
            </button>

            {isSyncing && (
              <div className="space-y-2 p-3 bg-surface-bg border border-hairline rounded-xl animate-fadeIn">
                <p className="text-xs text-ink-secondary leading-5">
                  Scanning joined groups in the Facebook window. Keep it open until discovery completes.
                </p>
                <div className="flex items-center justify-between text-[11px] font-mono text-ink-muted tabular-nums">
                  <span>Found {foundCount}</span>
                  <span>Saved {modalGroups.length}</span>
                </div>
              </div>
            )}

            {modalGroups.length === 0 && !isSyncing ? (
              <div className="py-10 px-4 text-center space-y-2">
                <Users size={24} strokeWidth={1.5} className="mx-auto text-ink-muted" />
                <div className="text-xs font-medium text-ink-primary">No groups synced</div>
                <div className="text-xs text-ink-muted">Sync from Facebook or use Bulk import</div>
              </div>
            ) : (
              <>
                {/* Search Bar */}
                <div className="relative">
                  <Search size={14} strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
                  <input
                    type="text"
                    placeholder="Search groups"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-full h-9 pl-9 pr-8 bg-surface-bg border border-hairline rounded-lg text-xs text-ink-primary placeholder-ink-muted focus:outline-none focus:border-accent-soft"
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      onClick={() => setSearchTerm('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink-primary p-0.5 rounded"
                      aria-label="Clear search"
                    >
                      <X size={14} strokeWidth={1.5} />
                    </button>
                  )}
                </div>

                {searchTerm.trim() && (
                  <div className="flex items-center justify-between px-3 py-2 bg-surface-bg border border-hairline rounded-lg text-xs">
                    <span className="text-ink-secondary tabular-nums">
                      {filteredGroups.length} matches
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleSelectBatch(filteredGroups.length, false)}
                        className="px-2 py-0.5 bg-accent text-white rounded text-[11px] font-medium"
                      >
                        Select all
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectBatch(filteredGroups.length, true)}
                        className="px-2 py-0.5 bg-surface-raised border border-hairline text-ink-secondary rounded text-[11px] font-medium"
                      >
                        + Add all
                      </button>
                    </div>
                  </div>
                )}

                {/* Quick Batch & Custom Count */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 text-accent-text font-medium">
                      <button type="button" onClick={handleSelectAll} className="hover:underline">All</button>
                      <button type="button" onClick={() => handleSelectBatch(5)} className="hover:underline tabular-nums">5</button>
                      <button type="button" onClick={() => handleSelectBatch(10)} className="hover:underline tabular-nums">10</button>
                      <button type="button" onClick={() => handleSelectBatch(20)} className="hover:underline tabular-nums">20</button>
                      <button type="button" onClick={() => handleSelectBatch(50)} className="hover:underline tabular-nums">50</button>
                      <button type="button" onClick={handleClearAll} className="hover:underline text-semantic-negative">Clear</button>
                    </div>
                    <span className="text-[11px] font-mono text-ink-muted tabular-nums">
                      {selectedCount}/{filteredGroups.length}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 px-3 py-1.5 bg-surface-bg rounded-lg border border-hairline text-xs">
                    <div className="flex items-center gap-2 text-ink-secondary">
                      <span>Count:</span>
                      <input
                        type="number"
                        min="1"
                        max={filteredGroups.length || 1}
                        value={customBatchCount}
                        onChange={e => setCustomBatchCount(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            const count = parseInt(customBatchCount, 10);
                            if (!isNaN(count)) handleSelectBatch(count, false);
                          }
                        }}
                        className="w-14 h-7 px-2 text-center font-mono text-ink-primary bg-surface-card border border-hairline rounded text-xs focus:outline-none focus:border-accent-soft tabular-nums"
                      />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          const count = parseInt(customBatchCount, 10);
                          if (!isNaN(count)) handleSelectBatch(count, false);
                          else toast.warning('Enter a number');
                        }}
                        className="h-7 px-2.5 bg-accent hover:bg-accent-hover text-white rounded-md font-medium text-[11px]"
                      >
                        Select
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const count = parseInt(customBatchCount, 10);
                          if (!isNaN(count)) handleSelectBatch(count, true);
                          else toast.warning('Enter a number');
                        }}
                        className="h-7 px-2.5 bg-surface-raised hover:bg-surface-hover border border-hairline text-ink-primary rounded-md font-medium text-[11px]"
                      >
                        + Add
                      </button>
                    </div>
                  </div>
                </div>

                {/* Scrollable Groups List */}
                <div
                  onScroll={e => {
                    const el = e.currentTarget;
                    if (el.scrollHeight - el.scrollTop - el.clientHeight < 120) {
                      setVisibleLimit(prev => Math.min(prev + 60, filteredGroups.length));
                    }
                  }}
                  className="max-h-[240px] overflow-y-auto border border-hairline rounded-xl bg-surface-bg divide-y divide-hairline"
                >
                  {filteredGroups.length === 0 ? (
                    <div className="py-6 text-center text-xs text-ink-muted">
                      No groups match "{searchTerm}"
                    </div>
                  ) : (
                    <>
                      {filteredGroups.slice(0, visibleLimit).map(group => {
                        const isSelected = selectedIdsOrder.includes(group.id);
                        const orderIndex = selectedIdsOrder.indexOf(group.id) + 1;

                        return (
                          <div
                            key={group.id}
                            onClick={() => handleToggleSelect(group.id)}
                            className={`flex items-center gap-3 px-3 py-2 cursor-pointer transition-colors duration-150 ${
                              isSelected ? 'bg-accent/10' : 'hover:bg-surface-raised'
                            }`}
                          >
                            <div
                              className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 transition-colors duration-150 ${
                                isSelected
                                  ? 'bg-accent border-accent text-white'
                                  : 'border-hairline-strong bg-surface-card'
                              }`}
                            >
                              {isSelected && <Check size={11} strokeWidth={2.5} />}
                            </div>

                            {group.imageUrl ? (
                              <img
                                src={group.imageUrl}
                                alt={group.name}
                                className="w-7 h-7 rounded-md object-cover border border-hairline flex-shrink-0 bg-surface-card"
                                onError={e => {
                                  (e.currentTarget as HTMLElement).style.display = 'none';
                                }}
                              />
                            ) : (
                              <div className="w-7 h-7 rounded-md bg-surface-raised border border-hairline flex items-center justify-center font-medium text-ink-secondary text-[11px] flex-shrink-0">
                                {group.name ? group.name.charAt(0).toUpperCase() : 'G'}
                              </div>
                            )}

                            <div className="flex-1 min-w-0 flex items-center gap-1.5">
                              <div className="text-xs text-ink-primary truncate" title={group.name}>
                                {group.name}
                              </div>
                              {group.verified && (
                                <CheckCircle2 size={12} strokeWidth={1.5} className="text-semantic-positive flex-shrink-0" />
                              )}
                            </div>

                            {isSelected && (
                              <span className="font-mono text-[11px] text-accent-text tabular-nums flex-shrink-0">
                                {String(orderIndex).padStart(2, '0')}
                              </span>
                            )}
                          </div>
                        );
                      })}
                      {visibleLimit < filteredGroups.length && (
                        <div className="py-2 text-center text-[11px] text-ink-muted tabular-nums">
                          Showing {visibleLimit} of {filteredGroups.length}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {activeTab === 'import-links' && (
          <div className="p-4 flex-1 overflow-y-auto space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setImportText(SAMPLE_10_GROUPS_TEXT)}
                  className="h-7 px-2 text-[11px] font-medium rounded-md bg-surface-raised hover:bg-surface-hover text-ink-primary border border-hairline"
                >
                  +10 sample
                </button>
                <button
                  type="button"
                  onClick={() => setImportText(SAMPLE_20_GROUPS_TEXT)}
                  className="h-7 px-2 text-[11px] font-medium rounded-md bg-surface-raised hover:bg-surface-hover text-ink-primary border border-hairline"
                >
                  +20 sample
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const text = await navigator.clipboard.readText();
                      if (text?.trim()) {
                        setImportText(prev => (prev.trim() ? prev + '\n' + text.trim() : text.trim()));
                        toast.success('Pasted from clipboard');
                      }
                    } catch {
                      toast.error('Could not access clipboard');
                    }
                  }}
                  className="h-7 px-2 text-[11px] font-medium rounded-md bg-surface-raised hover:bg-surface-hover text-ink-secondary hover:text-ink-primary border border-hairline flex items-center gap-1"
                >
                  <ClipboardPaste size={12} strokeWidth={1.5} />
                  <span>Paste</span>
                </button>

                {groups.length > 0 && (
                  <button
                    type="button"
                    onClick={async () => {
                      const json = exportGroupsToJson(groups);
                      await navigator.clipboard.writeText(json);
                      toast.success(`Copied JSON for ${groups.length} groups`);
                    }}
                    className="h-7 px-2 text-[11px] font-medium rounded-md bg-surface-raised hover:bg-surface-hover text-ink-secondary hover:text-ink-primary border border-hairline flex items-center gap-1"
                  >
                    <Copy size={12} strokeWidth={1.5} />
                    <span>Copy JSON</span>
                  </button>
                )}
              </div>
            </div>

            <textarea
              rows={7}
              value={importText}
              onChange={e => setImportText(e.target.value)}
              placeholder="Paste Facebook group links or JSON export"
              className="w-full p-3 bg-surface-bg border border-hairline rounded-xl text-xs text-ink-primary placeholder-ink-muted focus:outline-none focus:border-accent-soft font-mono resize-none leading-relaxed"
            />

            <div className="flex items-center gap-2">
              <span className="text-xs text-ink-secondary flex-shrink-0">Category:</span>
              <input
                type="text"
                value={importCategory}
                onChange={e => setImportCategory(e.target.value)}
                placeholder="Category"
                className="flex-1 h-8 px-2.5 bg-surface-bg border border-hairline rounded-lg text-xs text-ink-primary focus:outline-none focus:border-accent-soft"
              />
            </div>

            <button
              type="button"
              onClick={handleImportLinks}
              disabled={!importText.trim()}
              className="w-full h-9 bg-accent hover:bg-accent-hover disabled:opacity-45 text-white text-xs font-medium rounded-lg transition-colors duration-150 flex items-center justify-center gap-1.5"
            >
              <ListPlus size={14} strokeWidth={1.5} />
              <span>Import groups</span>
            </button>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center gap-2 p-4 border-t border-hairline bg-surface-deep/60">
          <button
            type="button"
            onClick={handleSaveAsList}
            className="flex-1 h-9 px-4 bg-surface-raised hover:bg-surface-hover border border-hairline text-ink-primary font-medium text-xs rounded-lg transition-colors duration-150"
          >
            Save as list
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            className="flex-1 h-9 px-4 bg-accent hover:bg-accent-hover text-white font-medium text-xs rounded-lg transition-colors duration-150 tabular-nums"
          >
            Confirm ({selectedCount})
          </button>
        </div>
      </div>

      <UpdateModal
        isOpen={isUpdateModalOpen}
        onClose={() => setIsUpdateModalOpen(false)}
        onShowToast={(msg) => toast.info(msg)}
      />
    </div>
  );
};
