import React, { useState } from 'react';
import { AppSettings, BackupData } from '../../types/settings';
import { AIProviderType, AILanguage, AIStyle } from '../../types/ai';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';
import { ConfirmModal } from '../common/ConfirmModal';
import {
  Save,
  Download,
  Upload,
  Eye,
  EyeOff,
  Sliders,
  Sparkles,
  Database,
  Webhook,
  Globe,
} from 'lucide-react';
import { createFullBackup, inspectBackupJson, restoreFromBackup, RestorePreview } from '../../services/backup/backup-service';
import { downloadFile } from '../../utils/helpers';
import { useToast } from '../common/Toast';

interface SettingsManagerProps {
  settings: AppSettings;
  onSaveSettings: (settings: Partial<AppSettings>) => Promise<void>;
  onResetAllData: () => Promise<void>;
  onReloadData: () => Promise<void>;
}

export const SettingsManager: React.FC<SettingsManagerProps> = ({
  settings,
  onSaveSettings,
  onResetAllData,
  onReloadData,
}) => {
  const toast = useToast();

  const [activeTab, setActiveTab] = useState<'general' | 'queue' | 'ai' | 'facebook' | 'webhook' | 'storage'>('ai');

  const [formData, setFormData] = useState<AppSettings>(settings);
  const [showApiKey, setShowApiKey] = useState(false);

  const [backupPreview, setBackupPreview] = useState<RestorePreview | null>(null);
  const [parsedBackup, setParsedBackup] = useState<BackupData | null>(null);
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleProviderPresetChange = (provider: AIProviderType) => {
    let endpoint = 'https://api.openai.com/v1';
    let model = 'gpt-4o-mini';

    if (provider === 'gemini') {
      endpoint = 'https://generativelanguage.googleapis.com';
      model = 'gemini-1.5-flash';
    } else if (provider === 'custom') {
      endpoint = 'https://api.yourcustomendpoint.com/v1';
      model = 'custom-model';
    }

    setFormData(prev => ({
      ...prev,
      ai: { ...prev.ai, provider, endpoint, model },
    }));
  };

  const handleSaveAll = async () => {
    setIsSaving(true);
    try {
      await onSaveSettings(formData);
      toast.success('Settings saved');
    } catch {
      toast.error('Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportBackup = async () => {
    const backup = await createFullBackup();
    const jsonStr = JSON.stringify(backup, null, 2);
    downloadFile(`ai-group-poster-backup-${Date.now()}.json`, jsonStr, 'application/json');
    toast.success('Backup exported');
  };

  const handleBackupFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const { preview, parsed, error } = inspectBackupJson(text);
      if (error || !preview || !parsed) {
        toast.error(error || 'Invalid backup file');
        return;
      }
      setBackupPreview(preview);
      setParsedBackup(parsed);
      setIsBackupModalOpen(true);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleApplyRestore = async (mode: 'REPLACE' | 'MERGE') => {
    if (!parsedBackup) return;
    try {
      await restoreFromBackup(parsedBackup, mode);
      await onReloadData();
      toast.success(`Backup restored (${mode.toLowerCase()})`);
      setIsBackupModalOpen(false);
    } catch {
      toast.error('Failed to restore backup');
    }
  };

  const tabs: { id: typeof activeTab; label: string; icon: React.ReactNode }[] = [
    { id: 'ai', label: 'AI configuration', icon: <Sparkles size={16} strokeWidth={1.5} /> },
    { id: 'queue', label: 'Queue & pacing', icon: <Sliders size={16} strokeWidth={1.5} /> },
    { id: 'general', label: 'General', icon: <Sliders size={16} strokeWidth={1.5} /> },
    { id: 'facebook', label: 'Facebook & helper', icon: <Globe size={16} strokeWidth={1.5} /> },
    { id: 'webhook', label: 'Webhook / n8n', icon: <Webhook size={16} strokeWidth={1.5} /> },
    { id: 'storage', label: 'Backup & storage', icon: <Database size={16} strokeWidth={1.5} /> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-medium text-ink-primary">System settings</h3>
          <p className="text-xs text-ink-secondary mt-0.5">
            AI credentials, queue pacing, Facebook domains, and local storage backups
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          icon={<Save size={14} strokeWidth={1.5} />}
          isLoading={isSaving}
          onClick={handleSaveAll}
        >
          Save changes
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Settings Tab Navigation */}
        <div className="md:col-span-3 space-y-1">
          {tabs.map(t => {
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`relative w-full h-9 flex items-center gap-2.5 px-3 rounded-lg text-[13px] transition-colors duration-150 ${
                  isActive
                    ? 'bg-surface-raised text-ink-primary font-medium shadow-highlight'
                    : 'text-ink-secondary hover:text-ink-primary hover:bg-surface-card'
                }`}
              >
                {isActive && (
                  <span aria-hidden="true" className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-accent-soft" />
                )}
                <span className={isActive ? 'text-accent-text' : 'text-ink-muted'}>{t.icon}</span>
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Panels */}
        <div className="md:col-span-9 space-y-4">
          {activeTab === 'ai' && (
            <Card title="AI provider configuration" subtitle="OpenAI, Google Gemini, or any OpenAI-compatible endpoint">
              <div className="space-y-4 text-xs">
                <div>
                  <label className="block text-ink-secondary font-medium mb-2">Provider</label>
                  <div className="grid grid-cols-3 gap-3">
                    {(['openai', 'gemini', 'custom'] as AIProviderType[]).map(p => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => handleProviderPresetChange(p)}
                        className={`h-10 px-3 rounded-lg border text-center font-medium transition-colors duration-150 ${
                          formData.ai.provider === p
                            ? 'bg-accent/15 border-accent-soft text-ink-primary'
                            : 'bg-surface-bg border-hairline text-ink-secondary hover:border-hairline-strong'
                        }`}
                      >
                        {p === 'openai' ? 'OpenAI' : p === 'gemini' ? 'Google Gemini' : 'Custom API'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-ink-secondary font-medium mb-1">API base endpoint</label>
                    <input
                      type="text"
                      value={formData.ai.endpoint}
                      onChange={e =>
                        setFormData({
                          ...formData,
                          ai: { ...formData.ai, endpoint: e.target.value },
                        })
                      }
                      className="w-full h-9 bg-surface-bg border border-hairline rounded-lg px-3 text-ink-primary font-mono text-xs focus:outline-none focus:border-accent-soft"
                    />
                  </div>

                  <div>
                    <label className="block text-ink-secondary font-medium mb-1">Model name</label>
                    <input
                      type="text"
                      placeholder={formData.ai.provider === 'gemini' ? 'gemini-1.5-flash' : 'gpt-4o-mini'}
                      value={formData.ai.model}
                      onChange={e =>
                        setFormData({
                          ...formData,
                          ai: { ...formData.ai, model: e.target.value },
                        })
                      }
                      className="w-full h-9 bg-surface-bg border border-hairline rounded-lg px-3 text-ink-primary font-mono text-xs focus:outline-none focus:border-accent-soft"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-ink-secondary font-medium mb-1">
                    API key {formData.ai.provider !== 'custom' && '*'}
                  </label>
                  <div className="relative">
                    <input
                      type={showApiKey ? 'text' : 'password'}
                      placeholder="sk-..."
                      value={formData.ai.apiKey}
                      onChange={e =>
                        setFormData({
                          ...formData,
                          ai: { ...formData.ai, apiKey: e.target.value },
                        })
                      }
                      className="w-full h-9 bg-surface-bg border border-hairline rounded-lg px-3 pr-10 text-ink-primary font-mono text-xs focus:outline-none focus:border-accent-soft"
                    />
                    <button
                      type="button"
                      onClick={() => setShowApiKey(!showApiKey)}
                      aria-label={showApiKey ? 'Hide API key' : 'Show API key'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink-primary"
                    >
                      {showApiKey ? <EyeOff size={14} strokeWidth={1.5} /> : <Eye size={14} strokeWidth={1.5} />}
                    </button>
                  </div>
                  <p className="text-[11px] text-ink-muted mt-1.5">
                    Stored in Chrome local extension storage only
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-ink-secondary font-medium mb-1 tabular-nums">
                      Temperature ({formData.ai.temperature})
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={formData.ai.temperature}
                      onChange={e =>
                        setFormData({
                          ...formData,
                          ai: { ...formData.ai, temperature: parseFloat(e.target.value) },
                        })
                      }
                      className="w-full accent-accent mt-2"
                    />
                  </div>

                  <div>
                    <label className="block text-ink-secondary font-medium mb-1">Default language</label>
                    <select
                      value={formData.ai.defaultLanguage}
                      onChange={e =>
                        setFormData({
                          ...formData,
                          ai: { ...formData.ai, defaultLanguage: e.target.value as AILanguage },
                        })
                      }
                      className="w-full h-9 bg-surface-bg border border-hairline rounded-lg px-3 text-ink-primary focus:outline-none focus:border-accent-soft"
                    >
                      <option value="Bangla">Bangla</option>
                      <option value="Banglish">Banglish</option>
                      <option value="English">English</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-ink-secondary font-medium mb-1">Default style</label>
                    <select
                      value={formData.ai.defaultStyle}
                      onChange={e =>
                        setFormData({
                          ...formData,
                          ai: { ...formData.ai, defaultStyle: e.target.value as AIStyle },
                        })
                      }
                      className="w-full h-9 bg-surface-bg border border-hairline rounded-lg px-3 text-ink-primary focus:outline-none focus:border-accent-soft"
                    >
                      <option value="Marketplace">Marketplace</option>
                      <option value="Professional">Professional</option>
                      <option value="Friendly">Friendly</option>
                      <option value="Sales">Sales</option>
                      <option value="Short">Short</option>
                      <option value="Minimal">Minimal</option>
                      <option value="Detailed">Detailed</option>
                    </select>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {activeTab === 'queue' && (
            <Card title="Queue and pacing safeguards" subtitle="Human pacing rules between sequential group openings">
              <div className="space-y-4 text-xs">
                <div className="flex items-center justify-between p-4 bg-surface-bg border border-hairline rounded-xl gap-4">
                  <div>
                    <h4 className="font-medium text-ink-primary">Auto-open next group tab</h4>
                    <p className="text-ink-muted text-[11px] mt-0.5">
                      Navigate to the next queued group after you confirm Mark as posted.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.queue.autoOpenNextGroup}
                    onChange={e =>
                      setFormData({
                        ...formData,
                        queue: { ...formData.queue, autoOpenNextGroup: e.target.checked },
                      })
                    }
                    className="w-4 h-4 rounded bg-surface-card border-hairline-strong text-accent focus:ring-0"
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-surface-bg border border-hairline rounded-xl gap-4">
                  <div>
                    <h4 className="font-medium text-ink-primary">Require manual confirmation</h4>
                    <p className="text-ink-muted text-[11px] mt-0.5">
                      Never advance the queue without explicit user confirmation.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.queue.requireConfirmation}
                    onChange={e =>
                      setFormData({
                        ...formData,
                        queue: { ...formData.queue, requireConfirmation: e.target.checked },
                      })
                    }
                    className="w-4 h-4 rounded bg-surface-card border-hairline-strong text-accent focus:ring-0"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 bg-surface-bg border border-hairline rounded-xl space-y-2.5">
                    <label className="block text-ink-secondary font-medium">
                      Delay between groups (seconds)
                    </label>
                    <div className="flex gap-2">
                      {[
                        { sec: 0, label: '0s' },
                        { sec: 2, label: '2s' },
                        { sec: 5, label: '5s' },
                        { sec: 10, label: '10s' },
                      ].map(opt => (
                        <button
                          key={opt.sec}
                          type="button"
                          onClick={() =>
                            setFormData({
                              ...formData,
                              queue: { ...formData.queue, delayBetweenItemsSec: opt.sec },
                            })
                          }
                          className={`h-7 px-2.5 text-xs rounded-md font-mono font-medium transition-colors duration-150 tabular-nums ${
                            formData.queue.delayBetweenItemsSec === opt.sec
                              ? 'bg-accent text-white'
                              : 'bg-surface-card border border-hairline text-ink-secondary hover:text-ink-primary'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                    <input
                      type="number"
                      min="0"
                      max="300"
                      value={formData.queue.delayBetweenItemsSec}
                      onChange={e =>
                        setFormData({
                          ...formData,
                          queue: { ...formData.queue, delayBetweenItemsSec: parseInt(e.target.value, 10) || 0 },
                        })
                      }
                      className="w-full h-9 bg-surface-card border border-hairline rounded-lg px-3 font-mono text-ink-primary focus:outline-none focus:border-accent-soft tabular-nums"
                    />
                  </div>

                  <div className="p-4 bg-surface-bg border border-hairline rounded-xl space-y-2.5">
                    <label className="block text-ink-secondary font-medium">
                      Maximum posts per session
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="500"
                      value={formData.queue.maxItemsPerSession}
                      onChange={e =>
                        setFormData({
                          ...formData,
                          queue: { ...formData.queue, maxItemsPerSession: parseInt(e.target.value, 10) || 50 },
                        })
                      }
                      className="w-full h-9 bg-surface-card border border-hairline rounded-lg px-3 font-mono text-ink-primary focus:outline-none focus:border-accent-soft tabular-nums"
                    />
                    <p className="text-[11px] text-ink-muted">
                      Pauses the queue automatically after reaching this count
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {activeTab === 'general' && (
            <Card title="General preferences" subtitle="Extension display name and desktop alerts">
              <div className="space-y-4 text-xs">
                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Extension name</label>
                  <input
                    type="text"
                    value={formData.general.extensionName}
                    onChange={e =>
                      setFormData({
                        ...formData,
                        general: { ...formData.general, extensionName: e.target.value },
                      })
                    }
                    className="w-full h-9 bg-surface-bg border border-hairline rounded-lg px-3 text-ink-primary focus:outline-none focus:border-accent-soft"
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-surface-bg border border-hairline rounded-xl gap-4">
                  <div>
                    <h4 className="font-medium text-ink-primary">Browser notifications</h4>
                    <p className="text-ink-muted text-[11px] mt-0.5">
                      Show Chrome alerts when a group opens, pauses, or finishes
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.general.notificationsEnabled}
                    onChange={e =>
                      setFormData({
                        ...formData,
                        general: { ...formData.general, notificationsEnabled: e.target.checked },
                      })
                    }
                    className="w-4 h-4 rounded bg-surface-card border-hairline-strong text-accent focus:ring-0"
                  />
                </div>
              </div>
            </Card>
          )}

          {activeTab === 'facebook' && (
            <Card title="Facebook page detection" subtitle="In-page helper panel visibility on Facebook groups">
              <div className="space-y-4 text-xs">
                <div className="flex items-center justify-between p-4 bg-surface-bg border border-hairline rounded-xl gap-4">
                  <div>
                    <h4 className="font-medium text-ink-primary">Enable in-page helper dock</h4>
                    <p className="text-ink-muted text-[11px] mt-0.5">
                      Render the collapsible dispatch helper on active queue tabs
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.facebook.helperDockEnabled}
                    onChange={e =>
                      setFormData({
                        ...formData,
                        facebook: { ...formData.facebook, helperDockEnabled: e.target.checked },
                      })
                    }
                    className="w-4 h-4 rounded bg-surface-card border-hairline-strong text-accent focus:ring-0"
                  />
                </div>

                <div>
                  <label className="block text-ink-secondary font-medium mb-1">
                    Supported domains (comma separated)
                  </label>
                  <input
                    type="text"
                    value={formData.facebook.supportedDomains.join(', ')}
                    onChange={e =>
                      setFormData({
                        ...formData,
                        facebook: {
                          ...formData.facebook,
                          supportedDomains: e.target.value.split(',').map(d => d.trim()).filter(Boolean),
                        },
                      })
                    }
                    className="w-full h-9 bg-surface-bg border border-hairline rounded-lg px-3 font-mono text-ink-primary focus:outline-none focus:border-accent-soft"
                  />
                </div>
              </div>
            </Card>
          )}

          {activeTab === 'webhook' && (
            <Card title="Webhook / n8n integration" subtitle="Optional event dispatches to n8n, Make, or Zapier">
              <div className="space-y-4 text-xs">
                <div className="flex items-center justify-between p-4 bg-surface-bg border border-hairline rounded-xl gap-4">
                  <div>
                    <h4 className="font-medium text-ink-primary">Enable webhook dispatches</h4>
                    <p className="text-ink-muted text-[11px] mt-0.5">
                      Disabled by default until an endpoint is configured
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.webhook.enabled}
                    onChange={e =>
                      setFormData({
                        ...formData,
                        webhook: { ...formData.webhook, enabled: e.target.checked },
                      })
                    }
                    className="w-4 h-4 rounded bg-surface-card border-hairline-strong text-accent focus:ring-0"
                  />
                </div>

                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Webhook endpoint URL</label>
                  <input
                    type="url"
                    placeholder="https://your-n8n-instance.com/webhook/agp-events"
                    value={formData.webhook.endpoint}
                    onChange={e =>
                      setFormData({
                        ...formData,
                        webhook: { ...formData.webhook, endpoint: e.target.value },
                      })
                    }
                    className="w-full h-9 bg-surface-bg border border-hairline rounded-lg px-3 text-ink-primary font-mono text-xs focus:outline-none focus:border-accent-soft"
                  />
                </div>

                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Secret key</label>
                  <input
                    type="password"
                    placeholder="Shared secret for x-agp-secret header"
                    value={formData.webhook.secret}
                    onChange={e =>
                      setFormData({
                        ...formData,
                        webhook: { ...formData.webhook, secret: e.target.value },
                      })
                    }
                    className="w-full h-9 bg-surface-bg border border-hairline rounded-lg px-3 text-ink-primary font-mono text-xs focus:outline-none focus:border-accent-soft"
                  />
                </div>
              </div>
            </Card>
          )}

          {activeTab === 'storage' && (
            <Card title="Backup and storage" subtitle="Export or restore your complete extension database">
              <div className="space-y-4 text-xs">
                <div className="p-4 bg-surface-bg border border-hairline rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h4 className="font-medium text-ink-primary">Full system backup</h4>
                    <p className="text-ink-muted text-[11px] mt-0.5">
                      Download a JSON snapshot of groups, posts, templates, queue, and settings
                    </p>
                  </div>
                  <Button variant="primary" size="sm" icon={<Download size={14} strokeWidth={1.5} />} onClick={handleExportBackup}>
                    Export backup
                  </Button>
                </div>

                <div className="p-4 bg-surface-bg border border-hairline rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h4 className="font-medium text-ink-primary">Restore from backup</h4>
                    <p className="text-ink-muted text-[11px] mt-0.5">
                      Inspect a backup file before merging or replacing local data
                    </p>
                  </div>
                  <label className="inline-flex items-center justify-center font-medium rounded-lg h-8 text-xs px-3 gap-1.5 bg-surface-raised hover:bg-surface-hover text-ink-primary border border-hairline cursor-pointer transition-colors duration-150 select-none">
                    <Upload size={14} strokeWidth={1.5} />
                    <span>Import backup</span>
                    <input type="file" accept=".json" className="hidden" onChange={handleBackupFileSelect} />
                  </label>
                </div>

                <div className="p-4 bg-semantic-negative/10 border border-semantic-negative/25 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h4 className="font-medium text-semantic-negative">Reset all data</h4>
                    <p className="text-ink-secondary text-[11px] mt-0.5">
                      Permanently clears groups, posts, queue items, logs, and settings
                    </p>
                  </div>
                  <Button variant="danger" size="sm" onClick={() => setIsResetConfirmOpen(true)}>
                    Reset everything
                  </Button>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>

      <Modal
        isOpen={isBackupModalOpen}
        onClose={() => setIsBackupModalOpen(false)}
        title="Restore backup"
        description="Verify the backup contents before writing to local storage"
        maxWidth="lg"
      >
        {backupPreview && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-3 gap-3 tabular-nums">
              <div className="p-3 bg-surface-bg border border-hairline rounded-xl text-center">
                <div className="text-lg font-medium font-mono text-ink-primary">{backupPreview.groupCount}</div>
                <div className="text-[11px] text-ink-muted">Groups</div>
              </div>
              <div className="p-3 bg-surface-bg border border-hairline rounded-xl text-center">
                <div className="text-lg font-medium font-mono text-ink-primary">{backupPreview.postCount}</div>
                <div className="text-[11px] text-ink-muted">Posts</div>
              </div>
              <div className="p-3 bg-surface-bg border border-hairline rounded-xl text-center">
                <div className="text-lg font-medium font-mono text-ink-primary">{backupPreview.templateCount}</div>
                <div className="text-[11px] text-ink-muted">Templates</div>
              </div>
            </div>

            <div className="p-3 bg-surface-bg border border-hairline text-ink-secondary rounded-xl text-xs space-y-1">
              <div><strong className="font-medium text-ink-primary">Merge:</strong> append new items without deleting existing data</div>
              <div><strong className="font-medium text-ink-primary">Replace:</strong> overwrite all current data with this backup</div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-hairline">
              <Button variant="secondary" size="sm" onClick={() => setIsBackupModalOpen(false)}>Cancel</Button>
              <Button variant="outline" size="sm" onClick={() => handleApplyRestore('MERGE')}>Merge data</Button>
              <Button variant="danger" size="sm" onClick={() => handleApplyRestore('REPLACE')}>Replace all</Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmModal
        isOpen={isResetConfirmOpen}
        onClose={() => setIsResetConfirmOpen(false)}
        onConfirm={async () => {
          await onResetAllData();
          await onReloadData();
          toast.info('All data reset to defaults');
          setIsResetConfirmOpen(false);
        }}
        title="Reset all extension data"
        message="This will permanently erase all groups, posts, templates, queue items, and history."
        confirmLabel="Reset everything"
      />
    </div>
  );
};
