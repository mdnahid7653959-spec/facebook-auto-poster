import React from 'react';
import {
  LayoutDashboard,
  Users,
  PenSquare,
  ListOrdered,
  Sparkles,
  History as HistoryIcon,
  FileText,
  FileCode2,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import { BrandMark } from '../common/BrandMark';

export type TabType =
  | 'dashboard'
  | 'groups'
  | 'composer'
  | 'queue'
  | 'history'
  | 'ai'
  | 'templates'
  | 'logs'
  | 'settings';

interface SidebarProps {
  currentTab: TabType;
  onSelectTab: (tab: TabType) => void;
  queueCount: number;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

interface NavItem {
  id: TabType;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  queueCount,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const sections: { label: string; items: NavItem[] }[] = [
    {
      label: 'Workflow',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={16} strokeWidth={1.5} /> },
        { id: 'groups', label: 'My groups', icon: <Users size={16} strokeWidth={1.5} /> },
        { id: 'composer', label: 'Create post', icon: <PenSquare size={16} strokeWidth={1.5} /> },
        { id: 'queue', label: 'Posting queue', icon: <ListOrdered size={16} strokeWidth={1.5} />, badge: queueCount },
        { id: 'history', label: 'History', icon: <HistoryIcon size={16} strokeWidth={1.5} /> },
      ],
    },
    {
      label: 'Tools',
      items: [
        { id: 'ai', label: 'AI writer', icon: <Sparkles size={16} strokeWidth={1.5} /> },
        { id: 'templates', label: 'Templates', icon: <FileCode2 size={16} strokeWidth={1.5} /> },
      ],
    },
    {
      label: 'System',
      items: [
        { id: 'logs', label: 'Logs', icon: <FileText size={16} strokeWidth={1.5} /> },
        { id: 'settings', label: 'Settings', icon: <Settings size={16} strokeWidth={1.5} /> },
      ],
    },
  ];

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 md:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-60 bg-surface-deep border-r border-hairline flex flex-col h-[100dvh] md:h-screen select-none flex-shrink-0 transform transition-transform duration-200 ease-out md:static md:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
      {/* Brand Header */}
      <div className="h-16 px-4 border-b border-hairline flex items-center gap-3">
        <BrandMark size={28} />
        <div className="min-w-0">
          <h1 className="font-medium text-ink-primary text-[15px] leading-none truncate">
            AI Group Poster
          </h1>
          <p className="text-xs text-ink-muted mt-1 leading-none">Dispatch console</p>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-4 py-2 overflow-y-auto">
        {sections.map((section, idx) => (
          <div key={section.label} className={idx === 0 ? 'mt-2' : 'mt-6'}>
            <div className="px-2 mb-2 text-xs font-normal text-ink-muted">
              {section.label}
            </div>
            <div className="space-y-1">
              {section.items.map(item => {
                const isActive = currentTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectTab(item.id);
                      onCloseMobile?.();
                    }}
                    className={`relative w-full h-9 flex items-center justify-between px-2.5 rounded-lg text-[13px] transition-colors duration-150 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft ${
                      isActive
                        ? 'bg-surface-raised text-ink-primary font-medium shadow-highlight'
                        : 'text-ink-secondary font-normal hover:text-ink-primary hover:bg-surface-card'
                    }`}
                  >
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-accent-soft"
                      />
                    )}
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={`w-4 flex items-center justify-center flex-shrink-0 ${isActive ? 'text-accent-text' : 'text-ink-muted'}`}>
                        {item.icon}
                      </span>
                      <span className="truncate">{item.label}</span>
                    </div>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span
                        className={`text-[11px] font-mono tabular-nums px-1.5 py-0.5 rounded ${
                          isActive
                            ? 'bg-accent/20 text-accent-text'
                            : 'text-ink-muted'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Platform compliance footer */}
      <div className="p-4 border-t border-hairline">
        <div className="flex items-start gap-2.5 p-3 rounded-lg bg-surface-card border border-hairline">
          <ShieldCheck size={16} strokeWidth={1.5} className="flex-shrink-0 mt-0.5 text-semantic-positive" />
          <div className="text-xs leading-4">
            <div className="font-medium text-ink-primary">Human-reviewed queue</div>
            <div className="text-[11px] text-ink-muted mt-0.5">
              Every post waits for manual confirmation
            </div>
          </div>
        </div>
      </div>
      </aside>
    </>
  );
};
