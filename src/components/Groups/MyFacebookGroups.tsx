import React, { useState, useMemo, useEffect } from 'react';
import { Group, GroupPrivacy, DiscoveryProgress, FacebookAccountInfo } from '../../types/group';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { Modal } from '../common/Modal';
import { ConfirmModal } from '../common/ConfirmModal';
import {
  Plus,
  Upload,
  Download,
  Search,
  ExternalLink,
  Edit2,
  Trash2,
  CheckSquare,
  Square,
  Compass,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Lock,
  Globe,
  ArrowRight,
  Zap,
  ListPlus,
  FileCode2,
  Copy,
  Users,
} from 'lucide-react';
import { validateFacebookGroupUrl, detectDuplicateGroup } from '../../utils/validators';
import { generateId, formatDate, downloadFile, copyToClipboard, matchesGroupSearch } from '../../utils/helpers';
import { parseGroupsCsv, exportGroupsToCsv, CsvImportSummary } from '../../services/csv/csv-parser';
import { getDiscoveryProgress } from '../../services/facebook/discovery-manager';
import { getFacebookAccount } from '../../services/storage/chrome-storage';
import { useToast } from '../common/Toast';
import { SelectGroupsModal } from './SelectGroupsModal';
import { BulkAddGroupsModal } from './BulkAddGroupsModal';
import { JsonSyncModal } from './JsonSyncModal';
import { exportGroupsToJson } from '../../services/groups/bulk-group-importer';

interface MyFacebookGroupsProps {
  groups: Group[];
  onSaveGroup: (group: Group) => Promise<void>;
  onDeleteGroup: (id: string) => Promise<void>;
  onImportGroups: (groups: Group[]) => Promise<void>;
  onOpenGroupUrl: (url: string) => void;
  onProceedToPost: (selectedGroupIds: string[]) => void;
}

export const MyFacebookGroups: React.FC<MyFacebookGroupsProps> = ({
  groups,
  onSaveGroup,
  onDeleteGroup,
  onImportGroups,
  onOpenGroupUrl,
  onProceedToPost,
}) => {
  const toast = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [privacyFilter, setPrivacyFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  const [account, setAccount] = useState<FacebookAccountInfo | null>(null);

  const [discoveryProgress, setDiscoveryState] = useState<DiscoveryProgress>({
    state: 'NOT_CONNECTED',
    foundCount: 0,
    importedCount: 0,
    duplicateCount: 0,
    errorCount: 0,
    message: 'Click "Sync from Facebook" to scan joined groups.',
  });
  const [isDiscovering, setIsDiscovering] = useState(false);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isBulkAddOpen, setIsBulkAddOpen] = useState(false);
  const [isJsonSyncOpen, setIsJsonSyncOpen] = useState(false);
  const [isCsvModalOpen, setIsCsvModalOpen] = useState(false);
  const [isSelectModalOpen, setIsSelectModalOpen] = useState(false);
  const [isAutoJoinModalOpen, setIsAutoJoinModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<Group | null>(null);
  const [deletingGroupId, setDeletingGroupId] = useState<string | null>(null);

  const [autoJoinUrl, setAutoJoinUrl] = useState('');
  const [autoJoinDelay, setAutoJoinDelay] = useState(0);
  const [autoJoinMax, setAutoJoinMax] = useState(0);
  const [autoJoinQuestions, setAutoJoinQuestions] = useState(true);
  const [autoJoinCategory, setAutoJoinCategory] = useState('Auto Joined');
  const [isLaunchingAutoJoin, setIsLaunchingAutoJoin] = useState(false);

  const [formName, setFormName] = useState('');
  const [formUrl, setFormUrl] = useState('');
  const [formCategory, setFormCategory] = useState('General');
  const [formPrivacy, setFormPrivacy] = useState<GroupPrivacy>('PUBLIC');
  const [formNotes, setFormNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const [csvSummary, setCsvSummary] = useState<CsvImportSummary | null>(null);
  const [csvSkipDuplicates, setCsvSkipDuplicates] = useState(true);

  useEffect(() => {
    getFacebookAccount().then(setAccount);
    getDiscoveryProgress().then(prog => {
      setDiscoveryState(prog);
      if (prog.state === 'DISCOVERING') {
        setIsDiscovering(true);
      }
    });

    if (typeof chrome !== 'undefined' && chrome.storage?.onChanged) {
      const listener = () => {
        getDiscoveryProgress().then(prog => {
          setDiscoveryState(prog);
          setIsDiscovering(prog.state === 'DISCOVERING');
        });
      };
      chrome.storage.onChanged.addListener(listener);
      return () => chrome.storage.onChanged.removeListener(listener);
    }
  }, []);

  const handleLaunchAutoJoin = () => {
    if (!autoJoinUrl.trim()) {
      toast.error('Enter a Facebook group search URL or keyword');
      return;
    }

    setIsLaunchingAutoJoin(true);
    const config = {
      searchUrl: autoJoinUrl.trim(),
      delaySec: autoJoinDelay,
      maxGroups: autoJoinMax,
      autoAnswerQuestions: autoJoinQuestions,
      defaultAnswer: 'Yes, I agree to the group rules and guidelines.',
      saveToGroups: true,
      selectedCategory: autoJoinCategory.trim() || 'Auto Joined',
    };

    try {
      if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
        chrome.runtime.sendMessage(
          { type: 'START_AUTO_JOIN', payload: config },
          () => {
            setIsLaunchingAutoJoin(false);
            setIsAutoJoinModalOpen(false);
            if (chrome.runtime.lastError) {
              toast.error('Failed to start auto-join: ' + chrome.runtime.lastError.message);
            } else {
              toast.success('Auto-join started in Facebook search tab');
            }
          }
        );
      } else {
        setIsLaunchingAutoJoin(false);
        setIsAutoJoinModalOpen(false);
        toast.info('Auto-join triggered');
      }
    } catch (err: any) {
      setIsLaunchingAutoJoin(false);
      toast.error('Error: ' + (err?.message || String(err)));
    }
  };

  const handleDiscoverGroups = () => {
    setIsDiscovering(true);
    setDiscoveryState(prev => ({
      ...prev,
      state: 'DISCOVERING',
      foundCount: 0,
      importedCount: 0,
      duplicateCount: 0,
      errorCount: 0,
      message: 'Connecting to Facebook tab and discovering groups...',
    }));

    if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
      chrome.runtime.sendMessage({ type: 'START_GROUP_DISCOVERY' }, response => {
        if (chrome.runtime.lastError) {
          toast.error('Discovery error: ' + chrome.runtime.lastError.message);
          setIsDiscovering(false);
        } else if (response && !response.success) {
          toast.warning(response.error || 'Ensure Facebook is open and signed in');
          setIsDiscovering(false);
        }
      });
    } else {
      setTimeout(() => {
        setIsDiscovering(false);
        toast.info('Browser environment: simulated discovery');
      }, 1500);
    }
  };

  const categories = useMemo(() => {
    const set = new Set<string>();
    groups.forEach(g => {
      if (g.category) set.add(g.category);
    });
    return Array.from(set);
  }, [groups]);

  const filteredGroups = useMemo(() => {
    return groups.filter(g => {
      const matchesSearch = matchesGroupSearch(g, searchTerm);
      const matchesStatus = statusFilter === 'ALL' || g.status === statusFilter;
      const matchesPrivacy = privacyFilter === 'ALL' || g.privacy === privacyFilter;
      const matchesCategory = categoryFilter === 'ALL' || g.category === categoryFilter;
      return matchesSearch && matchesStatus && matchesPrivacy && matchesCategory;
    });
  }, [groups, searchTerm, statusFilter, privacyFilter, categoryFilter]);

  const selectedGroups = useMemo(() => groups.filter(g => g.selected), [groups]);
  const selectedCount = selectedGroups.length;
  const isAllSelected = groups.length > 0 && selectedCount === groups.length;

  const handleToggleSelectGroup = async (group: Group) => {
    await onSaveGroup({
      ...group,
      selected: !group.selected,
      updatedAt: Date.now(),
    });
  };

  const handleSelectAll = async () => {
    for (const group of groups) {
      if (!group.selected) {
        await onSaveGroup({ ...group, selected: true, updatedAt: Date.now() });
      }
    }
    toast.success(`Selected all ${groups.length} groups`);
  };

  const handleUnselectAll = async () => {
    for (const group of groups) {
      if (group.selected) {
        await onSaveGroup({ ...group, selected: false, updatedAt: Date.now() });
      }
    }
    toast.info('Cleared selection');
  };

  const handleSelectBatch = async (count: number) => {
    const targetGroups = filteredGroups.slice(0, count);
    const targetIds = new Set(targetGroups.map(g => g.id));
    for (const group of groups) {
      const shouldSelect = targetIds.has(group.id);
      if (group.selected !== shouldSelect) {
        await onSaveGroup({ ...group, selected: shouldSelect, updatedAt: Date.now() });
      }
    }
    toast.success(`Selected first ${Math.min(count, targetGroups.length)} groups`);
  };

  const resetForm = () => {
    setFormName('');
    setFormUrl('');
    setFormCategory('General');
    setFormPrivacy('PUBLIC');
    setFormNotes('');
    setFormError(null);
    setEditingGroup(null);
  };

  const handleOpenAddModal = () => {
    resetForm();
    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = (group: Group) => {
    setEditingGroup(group);
    setFormName(group.name);
    setFormUrl(group.url);
    setFormCategory(group.category || 'General');
    setFormPrivacy(group.privacy || 'PUBLIC');
    setFormNotes(group.notes || '');
    setFormError(null);
    setIsAddModalOpen(true);
  };

  const handleSaveSingleGroup = async () => {
    const validation = validateFacebookGroupUrl(formUrl);
    if (!validation.valid) {
      setFormError(validation.errors?.join(', ') || 'Invalid Facebook group URL');
      return;
    }

    if (detectDuplicateGroup(formUrl, groups, editingGroup?.id)) {
      setFormError('This group already exists in your list');
      return;
    }

    const now = Date.now();
    const groupToSave: Group = {
      id: editingGroup ? editingGroup.id : generateId('grp'),
      name: formName.trim() || validation.groupId || 'Facebook Group',
      url: validation.cleanUrl || formUrl,
      groupId: validation.groupId,
      privacy: formPrivacy,
      category: formCategory.trim() || 'General',
      notes: formNotes.trim() || undefined,
      enabled: editingGroup ? editingGroup.enabled : true,
      selected: editingGroup ? editingGroup.selected : true,
      status: editingGroup ? editingGroup.status : 'READY',
      postCount: editingGroup ? editingGroup.postCount : 0,
      lastPostedAt: editingGroup ? editingGroup.lastPostedAt : undefined,
      discoveredAt: editingGroup?.discoveredAt || now,
      createdAt: editingGroup ? editingGroup.createdAt : now,
      updatedAt: now,
    };

    try {
      await onSaveGroup(groupToSave);
      toast.success(editingGroup ? 'Group updated' : 'Group added');
      setIsAddModalOpen(false);
      resetForm();
    } catch {
      setFormError('Failed to save group to local storage');
    }
  };

  const handleCsvFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = event => {
      const content = event.target?.result as string;
      const summary = parseGroupsCsv(content, groups);
      setCsvSummary(summary);
    };
    reader.readAsText(file);
  };

  const handleApplyCsvImport = async () => {
    if (!csvSummary) return;
    const rowsToImport = csvSummary.validRows;
    if (rowsToImport.length === 0) {
      toast.error('No valid groups found to import');
      return;
    }
    const now = Date.now();
    const newGroups: Group[] = rowsToImport.map(row => {
      const check = validateFacebookGroupUrl(row.url);
      return {
        id: generateId('grp'),
        name: row.name,
        url: check.cleanUrl || row.url,
        groupId: check.groupId,
        privacy: 'PUBLIC',
        category: row.category || 'General',
        location: row.location,
        notes: row.notes,
        enabled: true,
        selected: true,
        status: 'READY',
        postCount: 0,
        createdAt: now,
        updatedAt: now,
      };
    });

    await onImportGroups(newGroups);
    toast.success(`Imported ${newGroups.length} groups`);
    setIsCsvModalOpen(false);
    setCsvSummary(null);
  };

  const handleExportCsv = () => {
    if (groups.length === 0) {
      toast.info('No groups to export');
      return;
    }
    const csvData = exportGroupsToCsv(groups);
    downloadFile(csvData, `facebook_groups_${Date.now()}.csv`, 'text/csv');
    toast.success('Groups exported as CSV');
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Discovery & Action Header */}
      <Card bodyClassName="p-5">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2 text-xs text-ink-secondary">
              <span
                className={`w-2 h-2 rounded-full ${
                  account?.name ? 'bg-semantic-positive' : 'bg-ink-muted'
                }`}
              />
              <span>
                {account?.name ? `Connected: ${account.name}` : 'Signed-in browser session'}
              </span>
            </div>
            <h2 className="text-lg font-medium text-ink-primary">My Facebook groups</h2>
            <p className="text-xs text-ink-secondary max-w-2xl leading-5">
              Sync joined groups directly from Facebook, bulk-import links or JSON, or launch search auto-join.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
            <Button
              variant="accent"
              size="md"
              icon={<Compass size={15} strokeWidth={1.5} className={isDiscovering ? 'animate-spin' : ''} />}
              isLoading={isDiscovering}
              onClick={handleDiscoverGroups}
            >
              {isDiscovering ? 'Syncing...' : 'Sync from Facebook'}
            </Button>

            <Button
              variant="primary"
              size="md"
              icon={<ListPlus size={15} strokeWidth={1.5} />}
              onClick={() => setIsBulkAddOpen(true)}
            >
              Bulk add
            </Button>

            <Button
              variant="secondary"
              size="md"
              icon={<Zap size={15} strokeWidth={1.5} />}
              onClick={() => setIsAutoJoinModalOpen(true)}
            >
              Auto-join
            </Button>

            <Button
              variant="secondary"
              size="md"
              icon={<Users size={15} strokeWidth={1.5} />}
              onClick={() => setIsSelectModalOpen(true)}
            >
              Quick select
            </Button>

            <Button
              variant="outline"
              size="sm"
              icon={<FileCode2 size={14} strokeWidth={1.5} />}
              onClick={() => setIsJsonSyncOpen(true)}
            >
              JSON sync
            </Button>

            <Button
              variant="outline"
              size="sm"
              icon={<Upload size={14} strokeWidth={1.5} />}
              onClick={() => setIsCsvModalOpen(true)}
            >
              CSV
            </Button>

            <Button
              variant="outline"
              size="sm"
              icon={<Download size={14} strokeWidth={1.5} />}
              onClick={handleExportCsv}
              disabled={groups.length === 0}
            >
              Export
            </Button>

            <Button
              variant="outline"
              size="sm"
              icon={<Plus size={14} strokeWidth={1.5} />}
              onClick={handleOpenAddModal}
            >
              Add group
            </Button>
          </div>
        </div>

        {/* Discovery Status Banners */}
        {discoveryProgress.state === 'DISCOVERING' && (
          <div className="mt-4 p-4 rounded-xl bg-surface-bg border border-hairline space-y-2 animate-fadeIn">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-ink-primary flex items-center gap-2">
                <RefreshCw size={14} strokeWidth={1.5} className="animate-spin text-accent-text" />
                <span>Scanning Facebook groups ({discoveryProgress.foundCount} verified)</span>
              </span>
              <span className="text-ink-muted font-mono tabular-nums">
                Duplicates: {discoveryProgress.duplicateCount}
              </span>
            </div>
            <div className="w-full bg-surface-raised rounded-full h-1.5 overflow-hidden">
              <div className="bg-accent-soft h-full rounded-full w-2/3 transition-all duration-300" />
            </div>
          </div>
        )}

        {discoveryProgress.state === 'DISCOVERY_COMPLETE' && (
          <div className="mt-4 p-4 rounded-xl bg-semantic-positive/10 border border-semantic-positive/25 space-y-2">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 size={16} strokeWidth={1.5} className="text-semantic-positive flex-shrink-0" />
                <div>
                  <h4 className="text-xs font-medium text-ink-primary">
                    {groups.length} verified groups synced
                  </h4>
                  <p className="text-xs text-ink-secondary">
                    Canonical deduplication completed
                  </p>
                </div>
              </div>
              <span className="text-xs text-semantic-positive font-mono tabular-nums">
                {groups.length} total
              </span>
            </div>
            {discoveryProgress.debugMetrics && (
              <div className="text-[11px] font-mono text-ink-muted pt-2 border-t border-hairline grid grid-cols-2 md:grid-cols-4 gap-2 tabular-nums">
                <div>Candidates: <span className="text-ink-primary">{discoveryProgress.debugMetrics.candidateCount}</span></div>
                <div>Duplicates: <span className="text-ink-primary">{discoveryProgress.debugMetrics.duplicatesRemoved}</span></div>
                <div>Rejected: <span className="text-ink-primary">{discoveryProgress.debugMetrics.rejectedCount}</span></div>
                <div>Reason: <span className="text-ink-primary">{discoveryProgress.debugMetrics.completionReason}</span></div>
              </div>
            )}
          </div>
        )}

        {discoveryProgress.state === 'DISCOVERY_PARTIAL' && (
          <div className="mt-4 p-4 rounded-xl bg-semantic-warning/10 border border-semantic-warning/25 space-y-2">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <AlertCircle size={16} strokeWidth={1.5} className="text-semantic-warning flex-shrink-0" />
                <div>
                  <h4 className="text-xs font-medium text-ink-primary">
                    {groups.length} verified groups found (partial scan)
                  </h4>
                  <p className="text-xs text-ink-secondary">
                    Facebook stopped exposing additional items before target confirmation.
                  </p>
                </div>
              </div>
              <span className="text-xs text-semantic-warning font-mono tabular-nums">
                {discoveryProgress.completionReason || 'STAGNANT_TIMEOUT'}
              </span>
            </div>
          </div>
        )}

        {discoveryProgress.state === 'DISCOVERY_FAILED' && (
          <div className="mt-4 p-4 rounded-xl bg-semantic-negative/10 border border-semantic-negative/25 flex items-center gap-2.5">
            <AlertCircle size={16} strokeWidth={1.5} className="text-semantic-negative flex-shrink-0" />
            <div>
              <h4 className="text-xs font-medium text-ink-primary">Facebook group discovery failed</h4>
              <p className="text-xs text-ink-secondary">
                {discoveryProgress.message || 'Ensure Facebook is open and signed in.'}
              </p>
            </div>
          </div>
        )}

        {(discoveryProgress.state === 'NOT_CONNECTED' || discoveryProgress.state === 'FACEBOOK_NOT_OPEN') && groups.length === 0 && (
          <div className="mt-4 p-3 rounded-xl bg-surface-bg border border-hairline flex items-center justify-between gap-3 text-xs text-ink-secondary">
            <div className="flex items-center gap-2">
              <AlertCircle size={14} strokeWidth={1.5} className="text-ink-muted flex-shrink-0" />
              <span>Open Facebook in a Chrome tab and click Sync from Facebook.</span>
            </div>
            <a
              href="https://www.facebook.com/groups/joins/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent-text hover:underline font-medium flex-shrink-0"
            >
              Open Facebook groups
            </a>
          </div>
        )}
      </Card>

      {/* Search, Filter, and Batch Selection Controls */}
      <Card bodyClassName="p-4 space-y-3">
        <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
          <div className="relative flex-1 w-full">
            <Search size={14} strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              placeholder="Search groups"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full h-9 pl-9 pr-3 bg-surface-bg border border-hairline rounded-lg text-xs text-ink-primary placeholder-ink-muted focus:outline-none focus:border-accent-soft"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="h-9 px-3 bg-surface-bg border border-hairline rounded-lg text-xs text-ink-primary focus:outline-none focus:border-accent-soft"
            >
              <option value="ALL">All statuses</option>
              <option value="READY">Ready</option>
              <option value="POSTED">Posted</option>
              <option value="SKIPPED">Skipped</option>
              <option value="FAILED">Failed</option>
            </select>

            <select
              value={privacyFilter}
              onChange={e => setPrivacyFilter(e.target.value)}
              className="h-9 px-3 bg-surface-bg border border-hairline rounded-lg text-xs text-ink-primary focus:outline-none focus:border-accent-soft"
            >
              <option value="ALL">All privacy</option>
              <option value="PUBLIC">Public</option>
              <option value="PRIVATE">Private</option>
            </select>

            {categories.length > 1 && (
              <select
                value={categoryFilter}
                onChange={e => setCategoryFilter(e.target.value)}
                className="h-9 px-3 bg-surface-bg border border-hairline rounded-lg text-xs text-ink-primary focus:outline-none focus:border-accent-soft"
              >
                <option value="ALL">All categories</option>
                {categories.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            )}

            <Button
              variant="outline"
              size="sm"
              icon={isAllSelected ? <CheckSquare size={14} strokeWidth={1.5} /> : <Square size={14} strokeWidth={1.5} />}
              onClick={isAllSelected ? handleUnselectAll : handleSelectAll}
              disabled={groups.length === 0}
            >
              {isAllSelected ? 'Unselect all' : 'Select all'}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => handleSelectBatch(10)}
              disabled={groups.length === 0}
            >
              First 10
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => handleSelectBatch(20)}
              disabled={groups.length === 0}
            >
              First 20
            </Button>
          </div>
        </div>

        {/* Summary Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-hairline text-xs text-ink-secondary">
          <div className="tabular-nums">
            Showing <span className="text-ink-primary font-medium">{filteredGroups.length}</span> of{' '}
            <span className="text-ink-primary font-medium">{groups.length}</span> groups
            {selectedCount > 0 && (
              <span className="ml-2 text-accent-text font-medium">
                · {selectedCount} selected
              </span>
            )}
          </div>

          {selectedCount > 0 && (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                icon={<Copy size={13} strokeWidth={1.5} />}
                onClick={async () => {
                  const json = exportGroupsToJson(selectedGroups, account?.name);
                  if (await copyToClipboard(json)) {
                    toast.success(`Copied ${selectedGroups.length} selected groups JSON`);
                  }
                }}
              >
                Copy JSON ({selectedCount})
              </Button>

              <Button
                variant="accent"
                size="sm"
                icon={<ArrowRight size={14} strokeWidth={1.5} />}
                onClick={() => onProceedToPost(selectedGroups.map(g => g.id))}
              >
                Create posting queue ({selectedCount})
              </Button>
            </div>
          )}
        </div>
      </Card>

      {/* Groups Table */}
      <Card noPadding>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-hairline bg-surface-deep/60 text-ink-muted select-none">
                <th className="py-3 px-4 w-12 text-center font-medium">
                  <button
                    type="button"
                    onClick={isAllSelected ? handleUnselectAll : handleSelectAll}
                    className="text-ink-muted hover:text-ink-primary"
                    title={isAllSelected ? 'Unselect all' : 'Select all'}
                  >
                    {isAllSelected ? <CheckSquare size={15} strokeWidth={1.5} className="text-accent-text" /> : <Square size={15} strokeWidth={1.5} />}
                  </button>
                </th>
                <th className="py-3 px-4 font-medium">Group name</th>
                <th className="py-3 px-4 font-medium">Slug / URL</th>
                <th className="py-3 px-4 font-medium">Privacy</th>
                <th className="py-3 px-4 font-medium">Category</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium">Last used</th>
                <th className="py-3 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {filteredGroups.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 px-6 text-center text-ink-muted">
                    <div className="max-w-md mx-auto space-y-3">
                      <Compass size={28} strokeWidth={1.5} className="mx-auto text-ink-muted" />
                      <h3 className="text-sm font-medium text-ink-primary">No Facebook groups found</h3>
                      <p className="text-xs text-ink-secondary">
                        {groups.length === 0
                          ? 'Open Facebook in a tab and click Sync from Facebook to discover joined groups.'
                          : 'No groups match your search or filters.'}
                      </p>
                      {groups.length === 0 && (
                        <div className="pt-1">
                          <Button
                            variant="accent"
                            size="sm"
                            icon={<Compass size={14} strokeWidth={1.5} />}
                            onClick={handleDiscoverGroups}
                          >
                            Sync from Facebook
                          </Button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredGroups.map(group => {
                  const isSelected = Boolean(group.selected);
                  return (
                    <tr
                      key={group.id}
                      className={`transition-colors duration-150 ${
                        isSelected
                          ? 'bg-accent/10 hover:bg-accent/15'
                          : 'hover:bg-surface-raised/60'
                      }`}
                    >
                      <td className="py-3 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleSelectGroup(group)}
                          className="text-ink-muted hover:text-ink-primary"
                        >
                          {isSelected ? (
                            <CheckSquare size={15} strokeWidth={1.5} className="text-accent-text" />
                          ) : (
                            <Square size={15} strokeWidth={1.5} />
                          )}
                        </button>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          {group.imageUrl ? (
                            <img
                              src={group.imageUrl}
                              alt={group.name}
                              className="w-8 h-8 rounded-lg object-cover border border-hairline flex-shrink-0 bg-surface-raised"
                              onError={e => { (e.currentTarget as HTMLElement).style.display = 'none'; }}
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-lg bg-surface-raised border border-hairline flex items-center justify-center font-medium text-ink-secondary text-xs flex-shrink-0">
                              {group.name ? group.name.charAt(0).toUpperCase() : 'G'}
                            </div>
                          )}
                          <div className="min-w-0 max-w-xs">
                            <div className="font-medium text-ink-primary truncate" title={group.name}>
                              {group.name}
                            </div>
                            {group.location && (
                              <span className="text-[11px] text-ink-muted">{group.location}</span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <a
                          href={group.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-mono text-accent-text hover:underline inline-flex items-center gap-1 max-w-[200px] truncate"
                        >
                          <span className="truncate">
                            {group.groupId || group.url.replace(/^https?:\/\/(www\.)?facebook\.com\/groups\//, '')}
                          </span>
                          <ExternalLink size={11} strokeWidth={1.5} className="flex-shrink-0" />
                        </a>
                      </td>

                      <td className="py-3 px-4">
                        {group.privacy === 'PUBLIC' ? (
                          <span className="inline-flex items-center gap-1 text-xs text-semantic-positive">
                            <Globe size={12} strokeWidth={1.5} />
                            <span>Public</span>
                          </span>
                        ) : group.privacy === 'PRIVATE' ? (
                          <span className="inline-flex items-center gap-1 text-xs text-ink-secondary">
                            <Lock size={12} strokeWidth={1.5} />
                            <span>Private</span>
                          </span>
                        ) : (
                          <span className="text-ink-muted">—</span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <Badge variant="default" size="sm" dot={false}>
                          {group.category || 'General'}
                        </Badge>
                      </td>

                      <td className="py-3 px-4">
                        <Badge status={group.status} size="sm">
                          {group.status === 'IN_PROGRESS' ? 'In progress' : group.status.charAt(0) + group.status.slice(1).toLowerCase()}
                        </Badge>
                      </td>

                      <td className="py-3 px-4 font-mono text-[11px] text-ink-muted tabular-nums">
                        {group.lastPostedAt ? formatDate(group.lastPostedAt) : 'Never'}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => onOpenGroupUrl(group.url)}
                            className="p-1.5 text-ink-muted hover:text-ink-primary hover:bg-surface-raised rounded-md transition-colors duration-150"
                            title="Open in tab"
                          >
                            <ExternalLink size={14} strokeWidth={1.5} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(group)}
                            className="p-1.5 text-ink-muted hover:text-ink-primary hover:bg-surface-raised rounded-md transition-colors duration-150"
                            title="Edit group"
                          >
                            <Edit2 size={14} strokeWidth={1.5} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingGroupId(group.id)}
                            className="p-1.5 text-ink-muted hover:text-semantic-negative hover:bg-surface-raised rounded-md transition-colors duration-150"
                            title="Delete group"
                          >
                            <Trash2 size={14} strokeWidth={1.5} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Floating Bottom Selection Bar */}
      {selectedCount > 0 && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 bg-surface-card border border-hairline-strong rounded-xl px-4 py-3 shadow-panel flex items-center gap-4 animate-fadeIn">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-medium text-accent-text bg-accent/15 border border-accent-soft/30 px-2 py-1 rounded-md tabular-nums">
              {selectedCount}
            </span>
            <div>
              <div className="text-xs font-medium text-ink-primary">
                {selectedCount} {selectedCount === 1 ? 'group' : 'groups'} selected
              </div>
              <div className="text-[11px] text-ink-muted">Ready for sequential queue</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleUnselectAll}>
              Clear
            </Button>
            <Button
              variant="accent"
              size="sm"
              icon={<ArrowRight size={14} strokeWidth={1.5} />}
              onClick={() => onProceedToPost(selectedGroups.map(g => g.id))}
            >
              Create queue
            </Button>
          </div>
        </div>
      )}

      {/* Modal: Add/Edit Group */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title={editingGroup ? 'Edit Facebook group' : 'Add Facebook group'}
      >
        <div className="space-y-4">
          {!editingGroup && (
            <div className="p-3 rounded-xl bg-surface-bg border border-hairline flex items-center justify-between gap-3 text-xs">
              <span className="text-ink-secondary">
                Need to add 10 or more groups at once?
              </span>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                icon={<ListPlus size={14} strokeWidth={1.5} />}
                onClick={() => {
                  setIsAddModalOpen(false);
                  setIsBulkAddOpen(true);
                }}
              >
                Bulk add
              </Button>
            </div>
          )}

          {formError && (
            <div className="p-3 rounded-lg bg-semantic-negative/10 border border-semantic-negative/25 text-semantic-negative text-xs flex items-center gap-2">
              <AlertCircle size={14} strokeWidth={1.5} />
              <span>{formError}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-ink-secondary mb-1">
              Group name *
            </label>
            <input
              type="text"
              value={formName}
              onChange={e => setFormName(e.target.value)}
              placeholder="Rangamati Buy Sell"
              className="w-full h-9 px-3 bg-surface-bg border border-hairline rounded-lg text-xs text-ink-primary placeholder-ink-muted focus:outline-none focus:border-accent-soft"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-secondary mb-1">
              Facebook group URL *
            </label>
            <input
              type="text"
              value={formUrl}
              onChange={e => setFormUrl(e.target.value)}
              placeholder="https://www.facebook.com/groups/yourgroupname"
              className="w-full h-9 px-3 bg-surface-bg border border-hairline rounded-lg text-xs font-mono text-ink-primary placeholder-ink-muted focus:outline-none focus:border-accent-soft"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-ink-secondary mb-1">Category</label>
              <input
                type="text"
                value={formCategory}
                onChange={e => setFormCategory(e.target.value)}
                placeholder="Buy & Sell"
                className="w-full h-9 px-3 bg-surface-bg border border-hairline rounded-lg text-xs text-ink-primary placeholder-ink-muted focus:outline-none focus:border-accent-soft"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-secondary mb-1">Privacy</label>
              <select
                value={formPrivacy}
                onChange={e => setFormPrivacy(e.target.value as GroupPrivacy)}
                className="w-full h-9 px-3 bg-surface-bg border border-hairline rounded-lg text-xs text-ink-primary focus:outline-none focus:border-accent-soft"
              >
                <option value="PUBLIC">Public group</option>
                <option value="PRIVATE">Private group</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-secondary mb-1">Notes</label>
            <textarea
              rows={2}
              value={formNotes}
              onChange={e => setFormNotes(e.target.value)}
              placeholder="Posting rules or admin approval notes"
              className="w-full p-3 bg-surface-bg border border-hairline rounded-lg text-xs text-ink-primary placeholder-ink-muted focus:outline-none focus:border-accent-soft"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-hairline">
            <Button variant="secondary" size="sm" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleSaveSingleGroup}>
              {editingGroup ? 'Update group' : 'Save group'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal: CSV Import */}
      <Modal
        isOpen={isCsvModalOpen}
        onClose={() => setIsCsvModalOpen(false)}
        title="Import groups via CSV"
      >
        <div className="space-y-4">
          <p className="text-xs text-ink-secondary leading-5">
            Upload a CSV file containing columns: <code className="font-mono text-ink-primary">name</code>, <code className="font-mono text-ink-primary">url</code>, and optional <code className="font-mono text-ink-primary">category</code> and <code className="font-mono text-ink-primary">privacy</code>.
          </p>

          <input
            type="file"
            accept=".csv"
            onChange={handleCsvFileUpload}
            className="w-full text-xs text-ink-secondary file:mr-3 file:h-8 file:px-3 file:rounded-lg file:border file:border-hairline file:text-xs file:font-medium file:bg-surface-raised file:text-ink-primary hover:file:bg-surface-hover cursor-pointer"
          />

          {csvSummary && (
            <div className="p-3 bg-surface-bg rounded-xl border border-hairline text-xs space-y-1 tabular-nums">
              <div className="font-medium text-ink-primary">CSV summary</div>
              <div className="text-ink-secondary">Total rows: {csvSummary.totalRows}</div>
              <div className="text-semantic-positive">Valid groups: {csvSummary.validRows.length}</div>
              <div className="text-semantic-warning">Duplicates: {csvSummary.duplicateRows.length}</div>
              <div className="text-semantic-negative">Invalid rows: {csvSummary.invalidRows.length}</div>
            </div>
          )}

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={csvSkipDuplicates}
              onChange={e => setCsvSkipDuplicates(e.target.checked)}
              className="rounded bg-surface-bg border-hairline-strong text-accent focus:ring-0"
            />
            <span className="text-xs text-ink-secondary">Skip duplicate URLs</span>
          </label>

          <div className="flex justify-end gap-2 pt-3 border-t border-hairline">
            <Button variant="secondary" size="sm" onClick={() => setIsCsvModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="accent"
              size="sm"
              disabled={!csvSummary || csvSummary.validRows.length === 0}
              onClick={handleApplyCsvImport}
            >
              Import {csvSummary?.validRows.length || 0} groups
            </Button>
          </div>
        </div>
      </Modal>

      {/* Confirm Delete Modal */}
      <ConfirmModal
        isOpen={Boolean(deletingGroupId)}
        onClose={() => setDeletingGroupId(null)}
        onConfirm={async () => {
          if (deletingGroupId) {
            await onDeleteGroup(deletingGroupId);
            setDeletingGroupId(null);
            toast.info('Group deleted');
          }
        }}
        title="Delete Facebook group"
        message="Remove this group from your saved list? Existing queue items for this group will remain."
        confirmLabel="Delete group"
        isDestructive={true}
      />

      {/* Auto-Joiner Modal */}
      <Modal
        isOpen={isAutoJoinModalOpen}
        onClose={() => setIsAutoJoinModalOpen(false)}
        title="Search and auto-joiner"
        description="Open a Facebook group search and join matching communities"
        maxWidth="lg"
      >
        <div className="space-y-4">
          <div className="p-3 bg-surface-bg border border-hairline rounded-xl text-xs text-ink-secondary leading-5">
            ফেসবুক গ্রুপ সার্চ লিংক বা কিওয়ার্ড দিন। এক্সটেনশন সরাসরি সার্চ পেজ ওপেন করে প্রতিটা গ্রুপে জয়েন করবে ও লিস্টে সেভ করবে।
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-ink-secondary block">
              Facebook search link or keyword *
            </label>
            <div className="relative">
              <Search size={14} strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
              <input
                type="text"
                value={autoJoinUrl}
                onChange={e => setAutoJoinUrl(e.target.value)}
                placeholder="https://www.facebook.com/search/groups/?q=shoes"
                className="w-full h-9 pl-9 pr-3 bg-surface-bg border border-hairline rounded-lg text-xs text-ink-primary placeholder-ink-muted focus:outline-none focus:border-accent-soft font-mono"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs text-ink-muted">Quick suggestions</div>
            <div className="flex flex-wrap gap-2">
              {[
                { label: 'Buy & Sell', q: 'buy and sell' },
                { label: 'Marketplace Dhaka', q: 'marketplace dhaka' },
                { label: 'Clothing Wholesale', q: 'clothing wholesale bangladesh' },
                { label: 'Freelancers & IT', q: 'freelancers bangladesh' },
                { label: 'Business Network', q: 'bangladesh entrepreneurs' },
              ].map(chip => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => setAutoJoinUrl(`https://www.facebook.com/search/groups/?q=${encodeURIComponent(chip.q)}`)}
                  className="h-7 text-xs bg-surface-bg hover:bg-surface-raised text-ink-secondary hover:text-ink-primary px-2.5 rounded-md transition-colors duration-150 border border-hairline"
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 p-3 bg-surface-bg border border-hairline rounded-xl">
            <div>
              <label className="text-xs font-medium text-ink-secondary block mb-1">
                Delay between joins
              </label>
              <select
                value={autoJoinDelay}
                onChange={e => setAutoJoinDelay(Number(e.target.value))}
                className="w-full h-9 px-2.5 bg-surface-card border border-hairline rounded-lg text-xs text-ink-primary focus:outline-none focus:border-accent-soft"
              >
                <option value={0}>0s (Immediate)</option>
                <option value={1}>1s (Fast)</option>
                <option value={2}>2s (Balanced)</option>
                <option value={4}>4s (Normal)</option>
                <option value={6}>6s (Cautious)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-ink-secondary block mb-1">
                Target limit
              </label>
              <select
                value={autoJoinMax}
                onChange={e => setAutoJoinMax(Number(e.target.value))}
                className="w-full h-9 px-2.5 bg-surface-card border border-hairline rounded-lg text-xs text-ink-primary focus:outline-none focus:border-accent-soft"
              >
                <option value={0}>All available</option>
                <option value={10}>10 groups</option>
                <option value={20}>20 groups</option>
                <option value={50}>50 groups</option>
              </select>
            </div>

            <div className="col-span-2">
              <label className="text-xs font-medium text-ink-secondary block mb-1">
                Save to category
              </label>
              <input
                type="text"
                value={autoJoinCategory}
                onChange={e => setAutoJoinCategory(e.target.value)}
                placeholder="Auto Joined"
                className="w-full h-9 px-3 bg-surface-card border border-hairline rounded-lg text-xs text-ink-primary focus:outline-none focus:border-accent-soft"
              />
            </div>

            <div className="col-span-2 pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-ink-secondary text-xs">
                <input
                  type="checkbox"
                  checked={autoJoinQuestions}
                  onChange={e => setAutoJoinQuestions(e.target.checked)}
                  className="w-4 h-4 rounded text-accent border-hairline-strong bg-surface-card focus:ring-0"
                />
                <span>Auto-agree to group rules and answer membership questions</span>
              </label>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-hairline">
            <Button variant="secondary" size="sm" onClick={() => setIsAutoJoinModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="accent"
              size="sm"
              icon={<Zap size={14} strokeWidth={1.5} />}
              onClick={handleLaunchAutoJoin}
              isLoading={isLaunchingAutoJoin}
            >
              Launch auto-join
            </Button>
          </div>
        </div>
      </Modal>

      <SelectGroupsModal
        isOpen={isSelectModalOpen}
        onClose={() => setIsSelectModalOpen(false)}
        groups={groups}
        selectedGroupIds={selectedGroups.map(g => g.id)}
        onConfirm={async (selected) => {
          const ids = selected.map(g => g.id);
          for (const g of groups) {
            const isNowSelected = ids.includes(g.id);
            if (g.selected !== isNowSelected) {
              await onSaveGroup({ ...g, selected: isNowSelected, updatedAt: Date.now() });
            }
          }
          toast.success(`Updated selection (${ids.length} groups)`);
        }}
        onSaveGroups={onImportGroups}
        onOpenGroupUrl={onOpenGroupUrl}
      />

      <BulkAddGroupsModal
        isOpen={isBulkAddOpen}
        onClose={() => setIsBulkAddOpen(false)}
        existingGroups={groups}
        onImportGroups={onImportGroups}
        onProceedToPost={onProceedToPost}
      />

      <JsonSyncModal
        isOpen={isJsonSyncOpen}
        onClose={() => setIsJsonSyncOpen(false)}
        groups={groups}
        accountName={account?.name}
        onImportGroups={onImportGroups}
        onReplaceAllGroups={async (newGroups) => {
          for (const g of groups) {
            await onDeleteGroup(g.id);
          }
          await onImportGroups(newGroups);
        }}
      />
    </div>
  );
};
