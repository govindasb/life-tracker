import type { ReactNode } from 'react';
import { CalendarDays, Flame, Home, Mic, Utensils, Wallet } from 'lucide-react';
import { StatusBadge } from '../../shared/components/StatusBadge';
import type { SystemStatusModel, TabKey } from '../types/system.types';

interface AppShellProps {
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
  systemStatus: SystemStatusModel | null;
  statusError: string | null;
  children: ReactNode;
}

const NAV_ITEMS: Array<{ key: TabKey; label: string; icon: typeof Home }> = [
  { key: 'home', label: 'Home', icon: Home },
  { key: 'habits', label: 'Habits', icon: Flame },
  { key: 'food', label: 'Food', icon: Utensils },
  { key: 'expenses', label: 'Expenses', icon: Wallet },
  { key: 'diary', label: 'Diary', icon: CalendarDays },
  { key: 'voice', label: 'Voice', icon: Mic },
];

export function AppShell({
  activeTab,
  onSelectTab,
  systemStatus,
  statusError,
  children,
}: AppShellProps) {
  const badgeTone = systemStatus?.isHealthy ? 'success' : statusError ? 'error' : 'warning';
  const badgeLabel = systemStatus?.isHealthy
    ? `API & DB Ready (${systemStatus.databaseName})`
    : statusError
      ? 'Backend Offline'
      : 'Connecting...';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className="flex items-center gap-3 text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-semibold tracking-tight text-white">Life Tracker</h1>
              <p className="text-xs text-slate-400">Personal Habits, Spend, Diary & Voice</p>
            </div>
          </button>

          <nav className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900/70 p-1">
            {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
              const isActive = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onSelectTab(key)}
                  className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/30'
                      : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>

          <StatusBadge label={badgeLabel} tone={badgeTone} />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
    </div>
  );
}
