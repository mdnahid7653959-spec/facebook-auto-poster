import React, { useState, useMemo } from 'react';
import { Group } from '../../types/group';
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
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowUpDown,
  ListPlus,
} from 'lucide-react';
import { validateFacebookGroupUrl, detectDuplicateGroup } from '../../utils/validators';
import { generateId, formatDate, downloadFile, matchesGroupSearch } from '../../utils/helpers';
import { parseGroupsCsv, exportGroupsToCsv, CsvImportSummary } from '../../services/csv/csv-parser';
import { useToast } from '../common/Toast';

interface GroupsManagerProps {
  groups: Group[];
  onSaveGroup: (group: Group) => Promise<void>;
  onDeleteGroup: (id: string) => Promise<void>;
  onImportGroups: (groups: Group[]) => Promise<void>;
  onOpenGroupUrl: (url: string) => void;
}

export const GroupsManager: React.FC<GroupsManagerProps> = ({
  groups,
  onSaveGroup,
  onDeleteGroup,
  onImportGroups,
  onOpenGroupUrl,
}) => {
  const toast = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'name' | 'createdAt' | 'postCount' | 'lastPostedAt'>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [isCsvModalOpen, setIsCsvModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<Group | null>(null);
  const [deletingGroupId, setDeletingGroupId] = useState<string | null>(null);

  const [formName, setFormName] = useState('');
  const [formUrl, setFormUrl] = useState('');
  const [formCategory, setFormCategory] = useState('General');
  const [formLocation, setFormLocation] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const [bulkText, setBulkText] = useState('');
  const [bulkCategory, setBulkCategory] = useState('General');

  const [csvSummary, setCsvSummary] = useState<CsvImportSummary | null>(null);
  const [csvSkipDuplicates, setCsvSkipDuplicates] = useState(true);

  const categories = useMemo(() => {
    const set = new Set<string>();
    groups.forEach(g => {
      if (g.category) set.add(g.category);
    });
    return Array.from(set);
  }, [groups]);

  const filteredGroups = useMemo(() => {
    return groups
      .filter(g => {
        const matchesSearch = matchesGroupSearch(g, searchTerm);
        const matchesStatus = statusFilter === 'ALL' || g.status === statusFilter;
        const matchesCategory = categoryFilter === 'ALL' || g.category === categoryFilter;
        return matchesSearch && matchesStatus && matchesCategory;
      })
      .sort((a, b) => {
        let valA = a[sortBy];
        let valB = b[sortBy];

        if (typeof valA === 'string') {
          return sortOrder === 'asc'
            ? valA.localeCompare(valB as string)
            : (valB as string).localeCompare(valA);
        }

        valA = (valA as number) || 0;
        valB = (valB as number) || 0;
        return sortOrder === 'asc' ? valA - valB : valB - valA;
      });
  }, [groups, searchTerm, statusFilter, categoryFilter, sortBy, sortOrder]);

  const handleOpenAdd = (groupToEdit?: Group) => {
    if (groupToEdit) {
      setEditingGroup(groupToEdit);
      setFormName(groupToEdit.name);
      setFormUrl(groupToEdit.url);
      setFormCategory(groupToEdit.category || 'General');
      setFormLocation(groupToEdit.location || '');
      setFormNotes(groupToEdit.notes || '');
    } else {
      setEditingGroup(null);
      setFormName('');
      setFormUrl('');
      setFormCategory('General');
      setFormLocation('');
      setFormNotes('');
    }
    setFormError(null);
    setIsAddModalOpen(true);
  };

  const handleSaveSingleGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formName.trim()) {
      setFormError('Group name is required');
      return;
    }

    const valResult = validateFacebookGroupUrl(formUrl);
    if (!valResult.valid) {
      setFormError(valResult.errors.join('; '));
      return;
    }

    const isDuplicate = detectDuplicateGroup(
      valResult.cleanUrl || formUrl,
      groups,
      editingGroup ? editingGroup.id : undefined
    );

    if (isDuplicate) {
      setFormError('A Facebook group with this URL or ID is already in your list');
      return;
    }

    const groupToSave: Group = {
      id: editingGroup ? editingGroup.id : generateId('grp'),
      name: formName.trim(),
      url: valResult.cleanUrl || formUrl.trim(),
      groupId: valResult.groupId,
      category: formCategory.trim() || 'General',
      location: formLocation.trim() || undefined,
      notes: formNotes.trim() || undefined,
      enabled: editingGroup ? editingGroup.enabled : true,
      status: editingGroup ? editingGroup.status : 'READY',
      postCount: editingGroup ? editingGroup.postCount : 0,
      lastPostedAt: editingGroup ? editingGroup.lastPostedAt : undefined,
      createdAt: editingGroup ? editingGroup.createdAt : Date.now(),
      updatedAt: Date.now(),
    };

    await onSaveGroup(groupToSave);
    toast.success(editingGroup ? 'Group updated' : 'Group added');
    setIsAddModalOpen(false);
  };

  const handleSaveBulk = async () => {
    const lines = bulkText.split('\n').map(l => l.trim()).filter(Boolean);
    if (lines.length === 0) {
      toast.error('Enter at least one Facebook group URL');
      return;
    }

    const newGroups: Group[] = [];
    let duplicates = 0;
    let invalids = 0;

    for (const line of lines) {
      let name = '';
      let url = line;

      if (line.includes(',')) {
        const parts = line.split(',');
        name = parts[0].trim();
        url = parts[1].trim();
      }

      const val = validateFacebookGroupUrl(url);
      if (!val.valid) {
        invalids++;
        continue;
      }

      if (detectDuplicateGroup(val.cleanUrl || url, [...groups, ...newGroups])) {
        duplicates++;
        continue;
      }

      if (!name) {
        name = (val.groupId || 'Facebook Group').replace(/[-_.]+/g, ' ');
        name = name.charAt(0).toUpperCase() + name.slice(1);
      }

      newGroups.push({
        id: generateId('grp'),
        name,
        url: val.cleanUrl || url,
        groupId: val.groupId,
        category: bulkCategory,
        enabled: true,
        status: 'READY',
        postCount: 0,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
    }

    if (newGroups.length > 0) {
      await onImportGroups(newGroups);
      toast.success(`Imported ${newGroups.length} groups (${duplicates} duplicates, ${invalids} invalid)`);
      setIsBulkModalOpen(false);
      setBulkText('');
    } else {
      toast.error(`No new groups imported (${duplicates} duplicates, ${invalids} invalid)`);
    }
  };

  const handleCsvFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const summary = parseGroupsCsv(text, groups);
      setCsvSummary(summary);
      setIsCsvModalOpen(true);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleConfirmCsvImport = async () => {
    if (!csvSummary) return;

    const toImport = csvSkipDuplicates
      ? csvSummary.validRows
      : [...csvSummary.validRows, ...csvSummary.duplicateRows.map(d => d.row)];

    const created: Group[] = toImport.map(r => {
      const val = validateFacebookGroupUrl(r.url);
      return {
        id: generateId('grp'),
        name: r.name,
        url: val.cleanUrl || r.url,
        groupId: val.groupId,
        category: r.category || 'General',
        location: r.location,
        notes: r.notes,
        enabled: true,
        status: 'READY',
        postCount: 0,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
    });

    await onImportGroups(created);
    toast.success(`Imported ${created.length} groups from CSV`);
    setIsCsvModalOpen(false);
    setCsvSummary(null);
  };

  const handleToggleEnabled = async (group: Group) => {
    const updated: Group = {
      ...group,
      enabled: !group.enabled,
      status: !group.enabled ? 'READY' : 'DISABLED',
      updatedAt: Date.now(),
    };
    await onSaveGroup(updated);
    toast.info(`Group ${updated.enabled ? 'enabled' : 'disabled'}`);
  };

  const handleExportCsv = () => {
    const csvData = exportGroupsToCsv(groups);
    downloadFile(`ai-group-poster-groups-${Date.now()}.csv`, csvData, 'text/csv');
    toast.success('Groups exported as CSV');
  };

  const handleExportJson = () => {
    const jsonData = JSON.stringify(groups, null, 2);
    downloadFile(`ai-group-poster-groups-${Date.now()}.json`, jsonData, 'application/json');
    toast.success('Groups exported as JSON');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="primary" size="sm" icon={<Plus size={14} strokeWidth={1.5} />} onClick={() => handleOpenAdd()}>
            Add group
          </Button>
          <Button variant="secondary" size="sm" icon={<ListPlus size={14} strokeWidth={1.5} />} onClick={() => setIsBulkModalOpen(true)}>
            Bulk add
          </Button>
          <label className="inline-flex items-center justify-center font-medium rounded-lg h-8 text-xs px-3 gap-1.5 bg-surface-raised hover:bg-surface-hover text-ink-primary border border-hairline cursor-pointer transition-colors duration-150 select-none">
            <Upload size={14} strokeWidth={1.5} />
            <span>Import CSV</span>
            <input type="file" accept=".csv" className="hidden" onChange={handleCsvFileChange} />
          </label>
          <Button variant="outline" size="sm" icon={<Download size={14} strokeWidth={1.5} />} onClick={handleExportCsv} disabled={groups.length === 0}>
            Export CSV
          </Button>
          <Button variant="outline" size="sm" icon={<Download size={14} strokeWidth={1.5} />} onClick={handleExportJson} disabled={groups.length === 0}>
            Export JSON
          </Button>
        </div>

        <div className="text-xs text-ink-secondary tabular-nums">
          Showing <span className="text-ink-primary font-medium">{filteredGroups.length}</span> of{' '}
          <span className="text-ink-primary font-medium">{groups.length}</span> groups
        </div>
      </div>

      <Card bodyClassName="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search size={14} strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              placeholder="Search groups"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full h-9 bg-surface-bg border border-hairline rounded-lg pl-9 pr-3 text-xs text-ink-primary placeholder-ink-muted focus:outline-none focus:border-accent-soft"
            />
          </div>

          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="w-full h-9 bg-surface-bg border border-hairline rounded-lg px-3 text-xs text-ink-primary focus:outline-none focus:border-accent-soft"
          >
            <option value="ALL">All statuses</option>
            <option value="READY">Ready</option>
            <option value="PENDING">Pending</option>
            <option value="POSTED">Posted</option>
            <option value="DISABLED">Disabled</option>
          </select>

          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="w-full h-9 bg-surface-bg border border-hairline rounded-lg px-3 text-xs text-ink-primary focus:outline-none focus:border-accent-soft"
          >
            <option value="ALL">All categories</option>
            {categories.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <div className="flex gap-2">
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as any)}
              className="flex-1 h-9 bg-surface-bg border border-hairline rounded-lg px-3 text-xs text-ink-primary focus:outline-none focus:border-accent-soft"
            >
              <option value="createdAt">Date added</option>
              <option value="name">Group name</option>
              <option value="postCount">Post count</option>
              <option value="lastPostedAt">Last posted</option>
            </select>
            <button
              type="button"
              onClick={() => setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'))}
              title={`Sort ${sortOrder === 'asc' ? 'descending' : 'ascending'}`}
              className="w-9 h-9 flex items-center justify-center bg-surface-bg border border-hairline rounded-lg text-ink-muted hover:text-ink-primary"
            >
              <ArrowUpDown size={14} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </Card>

      <Card noPadding>
        {filteredGroups.length === 0 ? (
          <div className="text-center py-12 text-ink-secondary">
            <p className="text-sm font-medium text-ink-primary">No Facebook groups found</p>
            <p className="text-xs mt-1 text-ink-muted">
              {groups.length === 0
                ? 'Add a group or import a CSV file to begin'
                : 'No groups matched your search or filters'}
            </p>
            {groups.length === 0 && (
              <Button variant="primary" size="sm" className="mt-4" icon={<Plus size={14} strokeWidth={1.5} />} onClick={() => handleOpenAdd()}>
                Add group
              </Button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-deep/60 text-ink-muted border-b border-hairline">
                <tr>
                  <th className="py-3 px-4 font-medium">Active</th>
                  <th className="py-3 px-4 font-medium">Group name</th>
                  <th className="py-3 px-4 font-medium">Category</th>
                  <th className="py-3 px-4 font-medium">Location</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium">Posts</th>
                  <th className="py-3 px-4 font-medium">Last posted</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {filteredGroups.map(group => (
                  <tr key={group.id} className="hover:bg-surface-raised/60 transition-colors duration-150">
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => handleToggleEnabled(group)}
                        title={group.enabled ? 'Click to disable' : 'Click to enable'}
                        className="text-ink-muted hover:text-ink-primary"
                      >
                        {group.enabled ? (
                          <CheckCircle2 size={16} strokeWidth={1.5} className="text-semantic-positive" />
                        ) : (
                          <XCircle size={16} strokeWidth={1.5} className="text-ink-muted" />
                        )}
                      </button>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-medium text-ink-primary max-w-[220px] truncate" title={group.name}>
                        {group.name}
                      </div>
                      <div className="text-[11px] font-mono text-ink-muted max-w-[220px] truncate" title={group.url}>
                        {group.url}
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <Badge variant="default" size="sm" dot={false}>{group.category}</Badge>
                    </td>

                    <td className="py-3 px-4 text-ink-secondary">{group.location || '—'}</td>
                    <td className="py-3 px-4"><Badge status={group.status} size="sm">{group.status}</Badge></td>
                    <td className="py-3 px-4 font-mono text-ink-primary tabular-nums">{group.postCount || 0}</td>
                    <td className="py-3 px-4 font-mono text-[11px] text-ink-muted tabular-nums">
                      {group.lastPostedAt ? formatDate(group.lastPostedAt) : 'Never'}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button type="button" onClick={() => onOpenGroupUrl(group.url)} title="Open in Facebook" className="p-1.5 rounded-md hover:bg-surface-raised text-ink-muted hover:text-ink-primary">
                          <ExternalLink size={14} strokeWidth={1.5} />
                        </button>
                        <button type="button" onClick={() => handleOpenAdd(group)} title="Edit group" className="p-1.5 rounded-md hover:bg-surface-raised text-ink-muted hover:text-ink-primary">
                          <Edit2 size={14} strokeWidth={1.5} />
                        </button>
                        <button type="button" onClick={() => setDeletingGroupId(group.id)} title="Delete group" className="p-1.5 rounded-md hover:bg-surface-raised text-ink-muted hover:text-semantic-negative">
                          <Trash2 size={14} strokeWidth={1.5} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title={editingGroup ? 'Edit Facebook group' : 'Add Facebook group'}
        description="Provide a direct Facebook group URL to validate and extract the group identifier"
      >
        <form onSubmit={handleSaveSingleGroup} className="space-y-4 text-xs">
          {formError && (
            <div className="p-3 bg-semantic-negative/10 border border-semantic-negative/25 text-semantic-negative rounded-lg flex items-center gap-2">
              <AlertTriangle size={16} strokeWidth={1.5} className="flex-shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div>
            <label className="block text-ink-secondary font-medium mb-1">Group name *</label>
            <input
              type="text"
              required
              placeholder="Dhaka Buy & Sell Marketplace"
              value={formName}
              onChange={e => setFormName(e.target.value)}
              className="w-full h-9 bg-surface-bg border border-hairline rounded-lg px-3 text-ink-primary focus:outline-none focus:border-accent-soft"
            />
          </div>

          <div>
            <label className="block text-ink-secondary font-medium mb-1">Facebook group URL *</label>
            <input
              type="url"
              required
              placeholder="https://www.facebook.com/groups/yourgroup/"
              value={formUrl}
              onChange={e => setFormUrl(e.target.value)}
              className="w-full h-9 bg-surface-bg border border-hairline rounded-lg px-3 font-mono text-ink-primary focus:outline-none focus:border-accent-soft"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-ink-secondary font-medium mb-1">Category</label>
              <input
                type="text"
                placeholder="Vehicles, Electronics"
                value={formCategory}
                onChange={e => setFormCategory(e.target.value)}
                className="w-full h-9 bg-surface-bg border border-hairline rounded-lg px-3 text-ink-primary focus:outline-none focus:border-accent-soft"
              />
            </div>

            <div>
              <label className="block text-ink-secondary font-medium mb-1">Location</label>
              <input
                type="text"
                placeholder="Dhaka, Bangladesh"
                value={formLocation}
                onChange={e => setFormLocation(e.target.value)}
                className="w-full h-9 bg-surface-bg border border-hairline rounded-lg px-3 text-ink-primary focus:outline-none focus:border-accent-soft"
              />
            </div>
          </div>

          <div>
            <label className="block text-ink-secondary font-medium mb-1">Notes</label>
            <textarea
              rows={2}
              placeholder="Posting rules or limits"
              value={formNotes}
              onChange={e => setFormNotes(e.target.value)}
              className="w-full bg-surface-bg border border-hairline rounded-lg p-3 text-ink-primary focus:outline-none focus:border-accent-soft"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-hairline">
            <Button variant="secondary" size="sm" type="button" onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
            <Button variant="primary" size="sm" type="submit">{editingGroup ? 'Save changes' : 'Add group'}</Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={isBulkModalOpen}
        onClose={() => setIsBulkModalOpen(false)}
        title="Bulk add Facebook groups"
        description="Enter one Facebook group URL per line, or Name, URL"
      >
        <div className="space-y-4 text-xs">
          <div>
            <label className="block text-ink-secondary font-medium mb-1">Category</label>
            <input
              type="text"
              value={bulkCategory}
              onChange={e => setBulkCategory(e.target.value)}
              className="w-full h-9 bg-surface-bg border border-hairline rounded-lg px-3 text-ink-primary focus:outline-none focus:border-accent-soft"
            />
          </div>

          <div>
            <label className="block text-ink-secondary font-medium mb-1">Group URLs</label>
            <textarea
              rows={8}
              placeholder={`https://www.facebook.com/groups/dhaka.bikes\nChattogram Gadgets, https://www.facebook.com/groups/ctg.gadgets`}
              value={bulkText}
              onChange={e => setBulkText(e.target.value)}
              className="w-full bg-surface-bg border border-hairline rounded-lg p-3 text-ink-primary font-mono text-xs focus:outline-none focus:border-accent-soft"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-hairline">
            <Button variant="secondary" size="sm" onClick={() => setIsBulkModalOpen(false)}>Cancel</Button>
            <Button variant="primary" size="sm" onClick={handleSaveBulk}>Import batch</Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={isCsvModalOpen}
        onClose={() => setIsCsvModalOpen(false)}
        title="CSV import preview"
        description="Review parsed rows before saving"
        maxWidth="2xl"
      >
        {csvSummary && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-3 gap-3 tabular-nums">
              <div className="p-3 bg-surface-bg border border-hairline rounded-xl text-center">
                <div className="text-lg font-medium font-mono text-semantic-positive">{csvSummary.validRows.length}</div>
                <div className="text-xs text-ink-secondary">Valid rows</div>
              </div>
              <div className="p-3 bg-surface-bg border border-hairline rounded-xl text-center">
                <div className="text-lg font-medium font-mono text-semantic-warning">{csvSummary.duplicateRows.length}</div>
                <div className="text-xs text-ink-secondary">Duplicates</div>
              </div>
              <div className="p-3 bg-surface-bg border border-hairline rounded-xl text-center">
                <div className="text-lg font-medium font-mono text-semantic-negative">{csvSummary.invalidRows.length}</div>
                <div className="text-xs text-ink-secondary">Invalid</div>
              </div>
            </div>

            {csvSummary.duplicateRows.length > 0 && (
              <label className="flex items-center gap-2 p-3 bg-surface-bg border border-hairline rounded-lg cursor-pointer">
                <input
                  type="checkbox"
                  checked={csvSkipDuplicates}
                  onChange={e => setCsvSkipDuplicates(e.target.checked)}
                  className="rounded bg-surface-card border-hairline-strong text-accent focus:ring-0"
                />
                <span className="text-ink-secondary">Skip {csvSummary.duplicateRows.length} duplicate groups</span>
              </label>
            )}

            <div className="max-h-48 overflow-y-auto border border-hairline rounded-lg">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface-deep text-ink-muted border-b border-hairline">
                  <tr>
                    <th className="p-2.5 font-medium">Name</th>
                    <th className="p-2.5 font-medium">URL</th>
                    <th className="p-2.5 font-medium">Category</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {csvSummary.validRows.slice(0, 10).map((r, i) => (
                    <tr key={i}>
                      <td className="p-2.5 text-ink-primary">{r.name}</td>
                      <td className="p-2.5 font-mono text-ink-muted truncate max-w-[200px]">{r.url}</td>
                      <td className="p-2.5 text-ink-secondary">{r.category}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-hairline">
              <Button variant="secondary" size="sm" onClick={() => setIsCsvModalOpen(false)}>Cancel</Button>
              <Button variant="accent" size="sm" onClick={handleConfirmCsvImport} disabled={csvSummary.validRows.length === 0}>
                Import {csvSummary.validRows.length} groups
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmModal
        isOpen={deletingGroupId !== null}
        onClose={() => setDeletingGroupId(null)}
        onConfirm={async () => {
          if (deletingGroupId) {
            await onDeleteGroup(deletingGroupId);
            toast.info('Group deleted');
            setDeletingGroupId(null);
          }
        }}
        title="Delete group"
        message="Remove this Facebook group? Pending queue items for this group will remain until cleared."
        confirmLabel="Delete"
      />
    </div>
  );
};
