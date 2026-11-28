import React, { useState, useEffect, useCallback } from 'react';
import { Group } from '../../types/group';
import { Post, PostTemplate } from '../../types/post';
import { QueueItem, QueueState } from '../../types/queue';
import { HistoryRecord } from '../../types/history';
import { LogEntry } from '../../types/log';
import { AppSettings } from '../../types/settings';
import { DEFAULT_SETTINGS, DEFAULT_TEMPLATES } from '../../utils/constants';
import {
  getGroups,
  setGroups,
  saveGroup,
  deleteGroup,
  getPosts,
  savePost,
  deletePost,
  getTemplates,
  saveTemplate,
  deleteTemplate,
  getQueue,
  setQueue,
  clearCompletedQueue,
  getQueueState,
  getHistory,
  clearHistory,
  getLogs,
  clearLogs,
  getSettings,
  updateSettings,
  resetAllData,
  INITIAL_QUEUE_STATE,
} from '../../services/storage/chrome-storage';
import {
  calculateQueueStats,
  moveQueueItem,
  createQueueItems,
} from '../../services/queue/queue-engine';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { TabType } from '../../components/layout/Sidebar';
import { DashboardOverview } from '../../components/Dashboard/DashboardOverview';
import { MyFacebookGroups } from '../../components/Groups/MyFacebookGroups';
import { PostComposer } from '../../components/Composer/PostComposer';
import { AICaptionGenerator } from '../../components/AI/AICaptionGenerator';
import { QueueManager } from '../../components/Queue/QueueManager';
import { PostingHistory } from '../../components/History/PostingHistory';
import { ActivityLogs } from '../../components/Logs/ActivityLogs';
import { TemplatesManager } from '../../components/Templates/TemplatesManager';
import { SettingsManager } from '../../components/Settings/SettingsManager';
import { OnboardingModal } from '../../components/Onboarding/OnboardingModal';
import { ToastProvider, useToast } from '../../components/common/Toast';

const DashboardContent: React.FC = () => {
  const toast = useToast();

  const [currentTab, setCurrentTab] = useState<TabType>('dashboard');

  const [groups, setGroupsState] = useState<Group[]>([]);
  const [posts, setPostsState] = useState<Post[]>([]);
  const [templates, setTemplatesState] = useState<PostTemplate[]>([]);
  const [queue, setQueueStateStore] = useState<QueueItem[]>([]);
  const [queueState, setQueueStateObj] = useState<QueueState>(INITIAL_QUEUE_STATE);
  const [history, setHistoryState] = useState<HistoryRecord[]>([]);
  const [logs, setLogsState] = useState<LogEntry[]>([]);
  const [settings, setSettingsState] = useState<AppSettings>(DEFAULT_SETTINGS);

  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [activeComposerPostId, setActiveComposerPostId] = useState<string>('');

  const loadAllData = useCallback(async () => {
    try {
      const [g, p, t, q, qs, h, l, s] = await Promise.all([
        getGroups(),
        getPosts(),
        getTemplates(),
        getQueue(),
        getQueueState(),
        getHistory(),
        getLogs(),
        getSettings(),
      ]);

      setGroupsState(g);
      setPostsState(p);
      setTemplatesState(t.length > 0 ? t : DEFAULT_TEMPLATES);
      setQueueStateStore(q);
      setQueueStateObj(qs);
      setHistoryState(h);
      setLogsState(l);
      setSettingsState(s);

      if (!s.hasCompletedOnboarding && g.length === 0) {
        setIsOnboardingOpen(true);
      }
    } catch (err) {
      console.error('Failed to load initial data:', err);
    }
  }, []);

  useEffect(() => {
    loadAllData();

    if (typeof chrome !== 'undefined' && chrome.storage?.onChanged) {
      const listener = () => {
        loadAllData();
      };
      chrome.storage.onChanged.addListener(listener);
      return () => chrome.storage.onChanged.removeListener(listener);
    }
  }, [loadAllData]);

  const queueStats = calculateQueueStats(queue);
  const selectedGroupIds = groups.filter(g => g.selected).map(g => g.id);

  const sendBackgroundMessage = (type: string, payload?: unknown) => {
    if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
      chrome.runtime.sendMessage({ type, payload }, () => {
        setTimeout(loadAllData, 300);
      });
    } else {
      toast.info(`Action triggered: ${type}`);
    }
  };

  const handleStartQueue = () => sendBackgroundMessage('START_QUEUE');
  const handlePauseQueue = () => sendBackgroundMessage('PAUSE_QUEUE');
  const handleResumeQueue = () => sendBackgroundMessage('RESUME_QUEUE');
  const handleStopQueue = () => sendBackgroundMessage('STOP_QUEUE');
  const handleMarkPosted = async (id: string) => { sendBackgroundMessage('MARK_AS_POSTED', { itemId: id }); };
  const handleSkipItem = async (id: string) => { sendBackgroundMessage('SKIP_CURRENT_ITEM', { itemId: id }); };
  const handleRetryItem = async (id: string) => { sendBackgroundMessage('RETRY_CURRENT_ITEM', { itemId: id }); };

  const handleOpenGroupUrl = (url: string) => {
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.create({ url, active: true });
    } else {
      window.open(url, '_blank');
    }
  };

  const handleSaveGroup = async (group: Group) => {
    await saveGroup(group);
    await loadAllData();
  };

  const handleDeleteGroup = async (id: string) => {
    await deleteGroup(id);
    await loadAllData();
  };

  const handleImportGroups = async (imported: Group[]) => {
    const existing = await getGroups();
    const updated = [...imported, ...existing];
    await setGroups(updated);
    await loadAllData();
  };

  const handleSavePost = async (post: Post) => {
    await savePost(post);
    await loadAllData();
  };

  const handleDeletePost = async (id: string) => {
    await deletePost(id);
    await loadAllData();
  };

  const handleSaveTemplate = async (tpl: PostTemplate) => {
    await saveTemplate(tpl);
    await loadAllData();
  };

  const handleDeleteTemplate = async (id: string) => {
    await deleteTemplate(id);
    await loadAllData();
  };

  const handleMoveQueueItem = async (id: string, direction: 'UP' | 'DOWN') => {
    await moveQueueItem(id, direction);
    await loadAllData();
  };

  const handleDeleteQueueItem = async (id: string) => {
    const q = await getQueue();
    const filtered = q.filter(item => item.id !== id);
    await setQueue(filtered);
    await loadAllData();
    toast.info('Item removed from queue');
  };

  const handleClearCompletedQueue = async () => {
    await clearCompletedQueue();
    await loadAllData();
    toast.info('Completed and skipped items cleared');
  };

  const handleCreateBatchQueue = async (groupIds: string[], postId: string) => {
    await createQueueItems(groupIds, postId);
    await loadAllData();
  };

  const handleClearHistory = async () => {
    await clearHistory();
    await loadAllData();
  };

  const handleClearLogs = async () => {
    await clearLogs();
    await loadAllData();
  };

  const handleSaveSettings = async (partial: Partial<AppSettings>) => {
    await updateSettings(partial);
    await loadAllData();
  };

  const handleResetAll = async () => {
    await resetAllData();
    await loadAllData();
  };

  const handleProceedToComposer = (selectedIds: string[]) => {
    if (selectedIds.length === 0) {
      toast.warning('Select at least one group first');
      return;
    }
    setCurrentTab('composer');
  };

  const tabTitles: Record<TabType, { title: string; description: string }> = {
    dashboard: {
      title: 'Dashboard',
      description: 'Session dispatch status, group readiness, and recent activity',
    },
    groups: {
      title: 'My groups',
      description: 'Discover joined Facebook groups, filter categories, and select targets',
    },
    composer: {
      title: 'Create post',
      description: 'Compose formatted captions, attach media, and prepare your posting queue',
    },
    queue: {
      title: 'Posting queue',
      description: 'Sequential human-in-the-loop session with step-by-step group verification',
    },
    history: {
      title: 'History',
      description: 'Record of confirmed, skipped, and failed group dispatches',
    },
    ai: {
      title: 'AI writer',
      description: 'Draft listing copy in Bangla, Banglish, or English via your configured model',
    },
    templates: {
      title: 'Templates',
      description: 'Reusable post layouts with placeholders like {product_name} and {price}',
    },
    logs: {
      title: 'Logs',
      description: 'Diagnostic stream for background workers and Facebook page handshakes',
    },
    settings: {
      title: 'Settings',
      description: 'AI provider credentials, pacing intervals, and local backup management',
    },
  };

  return (
    <DashboardLayout
      currentTab={currentTab}
      onSelectTab={setCurrentTab}
      title={tabTitles[currentTab].title}
      description={tabTitles[currentTab].description}
      queueCount={queue.filter(q => q.status === 'READY' || q.status === 'PENDING').length}
      queueState={queueState}
      hasGroups={groups.length > 0}
      onStartQueue={handleStartQueue}
      onPauseQueue={handlePauseQueue}
      onResumeQueue={handleResumeQueue}
      onOpenOnboarding={() => setIsOnboardingOpen(true)}
      onLoadDemoData={async () => {
        toast.info('Use "Discover groups" in My groups with your signed-in Facebook tab');
      }}
    >
      {currentTab === 'dashboard' && (
        <DashboardOverview
          groups={groups}
          posts={posts}
          queue={queue}
          queueState={queueState}
          queueStats={queueStats}
          history={history}
          onNavigateTab={setCurrentTab}
          onStartQueue={handleStartQueue}
          onPauseQueue={handlePauseQueue}
          onResumeQueue={handleResumeQueue}
          onStopQueue={handleStopQueue}
          onOpenGroupUrl={handleOpenGroupUrl}
        />
      )}

      {currentTab === 'groups' && (
        <MyFacebookGroups
          groups={groups}
          onSaveGroup={handleSaveGroup}
          onDeleteGroup={handleDeleteGroup}
          onImportGroups={handleImportGroups}
          onOpenGroupUrl={handleOpenGroupUrl}
          onProceedToPost={handleProceedToComposer}
        />
      )}

      {currentTab === 'composer' && (
        <PostComposer
          posts={posts}
          templates={templates}
          groups={groups}
          selectedGroupIds={selectedGroupIds}
          activePostId={activeComposerPostId}
          settings={settings}
          onSavePost={handleSavePost}
          onDeletePost={handleDeletePost}
          onCreateQueue={handleCreateBatchQueue}
          onNavigateTab={setCurrentTab}
        />
      )}

      {currentTab === 'queue' && (
        <QueueManager
          queue={queue}
          queueState={queueState}
          queueStats={queueStats}
          groups={groups}
          posts={posts}
          onStartQueue={handleStartQueue}
          onPauseQueue={handlePauseQueue}
          onResumeQueue={handleResumeQueue}
          onStopQueue={handleStopQueue}
          onMoveQueueItem={handleMoveQueueItem}
          onMarkPosted={handleMarkPosted}
          onSkipItem={handleSkipItem}
          onRetryItem={handleRetryItem}
          onDeleteQueueItem={handleDeleteQueueItem}
          onClearCompleted={handleClearCompletedQueue}
          onCreateBatchQueue={handleCreateBatchQueue}
          onOpenGroupUrl={handleOpenGroupUrl}
        />
      )}

      {currentTab === 'history' && (
        <PostingHistory
          history={history}
          onClearHistory={handleClearHistory}
          onOpenGroupUrl={handleOpenGroupUrl}
        />
      )}

      {currentTab === 'ai' && (
        <AICaptionGenerator
          settings={settings}
          onApplyCaptionToPost={caption => {
            if (posts.length > 0) {
              const p = posts[0];
              handleSavePost({ ...p, caption });
              setActiveComposerPostId(p.id);
            }
          }}
          onNavigateTab={setCurrentTab}
        />
      )}

      {currentTab === 'templates' && (
        <TemplatesManager
          templates={templates}
          onSaveTemplate={handleSaveTemplate}
          onDeleteTemplate={handleDeleteTemplate}
        />
      )}

      {currentTab === 'logs' && (
        <ActivityLogs
          logs={logs}
          onClearLogs={handleClearLogs}
          onRefreshLogs={loadAllData}
        />
      )}

      {currentTab === 'settings' && (
        <SettingsManager
          settings={settings}
          onSaveSettings={handleSaveSettings}
          onResetAllData={handleResetAll}
          onReloadData={loadAllData}
        />
      )}

      <OnboardingModal
        isOpen={isOnboardingOpen}
        onClose={async () => {
          setIsOnboardingOpen(false);
          await updateSettings({ hasCompletedOnboarding: true });
        }}
        onLoadDemoData={() => {
          setIsOnboardingOpen(false);
          setCurrentTab('groups');
        }}
      />
    </DashboardLayout>
  );
};

export const App: React.FC = () => {
  return (
    <ToastProvider>
      <DashboardContent />
    </ToastProvider>
  );
};
