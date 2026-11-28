import React, { useState } from 'react';
import { Sidebar, TabType } from './Sidebar';
import { Header } from './Header';
import { QueueState } from '../../types/queue';

interface DashboardLayoutProps {
  currentTab: TabType;
  onSelectTab: (tab: TabType) => void;
  title: string;
  description?: string;
  queueCount: number;
  queueState: QueueState;
  hasGroups: boolean;
  onStartQueue: () => void;
  onPauseQueue: () => void;
  onResumeQueue: () => void;
  onOpenOnboarding: () => void;
  onLoadDemoData: () => void;
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  currentTab,
  onSelectTab,
  title,
  description,
  queueCount,
  queueState,
  hasGroups,
  onStartQueue,
  onPauseQueue,
  onResumeQueue,
  onOpenOnboarding,
  onLoadDemoData,
  children,
}) => {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="flex h-[100dvh] w-full bg-surface-bg text-ink-primary overflow-hidden">
      <Sidebar
        currentTab={currentTab}
        onSelectTab={onSelectTab}
        queueCount={queueCount}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header
          title={title}
          description={description}
          queueState={queueState}
          hasGroups={hasGroups}
          onStartQueue={onStartQueue}
          onPauseQueue={onPauseQueue}
          onResumeQueue={onResumeQueue}
          onOpenOnboarding={onOpenOnboarding}
          onLoadDemoData={onLoadDemoData}
          onToggleMobileMenu={() => setMobileNavOpen(prev => !prev)}
        />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 bg-surface-bg">
          <div className="max-w-[1440px] mx-auto space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
};
