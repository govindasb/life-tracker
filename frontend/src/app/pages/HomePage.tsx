import {
  ArrowRight,
  CalendarDays,
  Database,
  Flame,
  Layers,
  Mic,
  RefreshCw,
  Utensils,
  Wallet,
} from 'lucide-react';
import { Card } from '../../shared/components/Card';
import { StatusBadge } from '../../shared/components/StatusBadge';
import { formatTodayDisplay, getCurrentYear } from '../../shared/utils/date.utils';
import type { SystemStatusModel, TabKey } from '../types/system.types';

interface HomePageProps {
  systemStatus: SystemStatusModel | null;
  statusError: string | null;
  onRefreshStatus: () => void;
  onSelectTab: (tab: TabKey) => void;
}

const TAB_CARDS: Array<{
  key: Exclude<TabKey, 'home'>;
  title: string;
  phase: string;
  summary: string;
  icon: typeof Flame;
  accent: string;
}> = [
  {
    key: 'habits',
    title: 'Tab 1 — Habit Heatmap',
    phase: 'Active',
    summary:
      'Track daily Yes/No habits across Jan 1 – Dec 31 with positive/negative color polarity, attestation lock, and automatic year rollover.',
    icon: Flame,
    accent: 'text-emerald-400 bg-emerald-500/10 ring-emerald-500/30',
  },
  {
    key: 'food',
    title: 'Tab 2 — Food & Drink Log',
    phase: 'Active',
    summary:
      'Log meals, snacks, sweets, and drinks with flexible units, optional AI calorie estimates, eating frequency, and alcohol insights.',
    icon: Utensils,
    accent: 'text-orange-400 bg-orange-500/10 ring-orange-500/30',
  },
  {
    key: 'expenses',
    title: 'Tab 3 — Expenses & Budgets',
    phase: 'Active',
    summary:
      'Log manual transactions, track monthly category budgets, and trigger in-app + desktop alerts at 80% and 100%.',
    icon: Wallet,
    accent: 'text-amber-400 bg-amber-500/10 ring-amber-500/30',
  },
  {
    key: 'diary',
    title: 'Tab 4 — Unified Diary',
    phase: 'Active',
    summary:
      'Calendar day-view drawer combining Google Calendar events (read-only), habits, food & calories, daily spend, workout/work summaries, and mood.',
    icon: CalendarDays,
    accent: 'text-sky-400 bg-sky-500/10 ring-sky-500/30',
  },
  {
    key: 'voice',
    title: 'Tab 5 — Voice Router',
    phase: 'Active',
    summary:
      'Speak naturally to extract habits, food logs, expenses, and diary notes via Gemini Flash into a confirmation card before atomic save.',
    icon: Mic,
    accent: 'text-violet-400 bg-violet-500/10 ring-violet-500/30',
  },
];

export function HomePage({
  systemStatus,
  statusError,
  onRefreshStatus,
  onSelectTab,
}: HomePageProps) {
  const currentYear = getCurrentYear();

  return (
    <div className="space-y-8">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-wider text-emerald-400 uppercase">
            {formatTodayDisplay()}
          </p>
          <h2 className="mt-1 text-3xl font-bold tracking-tight text-white">
            Welcome to Life Tracker ({currentYear})
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            Foundation shell running on the shared <code className="text-slate-200">dev-infrastructure</code>{' '}
            PostgreSQL network. Each tab is designed schema-first and built incrementally.
          </p>
        </div>

        <button
          type="button"
          onClick={onRefreshStatus}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-800"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh Status
        </button>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Backend API</span>
            <StatusBadge
              label={systemStatus ? systemStatus.status : statusError ? 'OFFLINE' : 'CHECKING'}
              tone={systemStatus?.isHealthy ? 'success' : statusError ? 'error' : 'warning'}
            />
          </div>
          <p className="mt-3 text-lg font-semibold text-white">Spring Boot 3.4 + Java 21</p>
          <p className="mt-1 text-xs text-slate-400">
            {statusError
              ? statusError
              : systemStatus
                ? `Connected • Server date ${systemStatus.serverDate}`
                : 'Checking http://localhost:8080/api/system/status'}
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Database & Migrations</span>
            <Database className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-3 text-lg font-semibold text-white">
            {systemStatus?.databaseName ?? 'life_tracker_db'}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Shared <code className="text-slate-300">dev-postgres</code> (PostgreSQL 17) • Flyway incremental migrations
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Frontend Layering</span>
            <Layers className="h-4 w-4 text-sky-400" />
          </div>
          <p className="mt-3 text-lg font-semibold text-white">Modular Feature Slices</p>
          <p className="mt-1 text-xs text-slate-400">
            Pages → Services → Repositories → Shared HTTP Client
          </p>
        </Card>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-semibold tracking-wider text-slate-300 uppercase">
            Application Modules
          </h3>
          <span className="text-xs text-slate-500">Select any tab to inspect its build plan</span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {TAB_CARDS.map(({ key, title, phase, summary, icon: Icon, accent }) => (
            <Card key={key} onClick={() => onSelectTab(key)} className="group flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ring-1 ${accent}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <StatusBadge label={phase} tone={phase === 'Active' ? 'success' : 'neutral'} />
                </div>
                <h4 className="mt-4 text-base font-semibold text-white">{title}</h4>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{summary}</p>
              </div>
              <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                <span>Open tab</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
