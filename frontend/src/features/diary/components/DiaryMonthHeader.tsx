import { Calendar, ChevronLeft, ChevronRight, Link2, Unlink } from 'lucide-react';
import {
  formatMonthHeading,
  getCurrentMonthStr,
  shiftMonthStr,
} from '../shared/diaryFormatters';
import type { GoogleCalendarStatusDto } from '../types/diary.types';

interface DiaryMonthHeaderProps {
  month: string;
  googleStatus: GoogleCalendarStatusDto | null;
  disconnecting: boolean;
  onChangeMonth: (month: string) => void;
  onJumpToday: () => void;
  onDisconnectGoogle: () => void;
}

export function DiaryMonthHeader({
  month,
  googleStatus,
  disconnecting,
  onChangeMonth,
  onJumpToday,
  onDisconnectGoogle,
}: DiaryMonthHeaderProps) {
  const isCurrentMonth = month === getCurrentMonthStr();

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-5 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-bold tracking-tight text-white">Unified Diary &amp; Calendar</h2>
          <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-xs font-medium text-sky-300">
            {formatMonthHeading(month)}
          </span>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-xl border border-slate-700 bg-slate-950/70 p-0.5">
            <button
              type="button"
              onClick={() => onChangeMonth(shiftMonthStr(month, -1))}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              title="Previous month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <label className="relative flex items-center gap-1.5 px-2 text-xs font-medium text-slate-200">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              <input
                type="month"
                value={month}
                onChange={(e) => {
                  if (e.target.value) onChangeMonth(e.target.value);
                }}
                className="bg-transparent text-xs font-medium text-slate-200 focus:outline-none [color-scheme:dark]"
              />
            </label>
            <button
              type="button"
              onClick={() => onChangeMonth(shiftMonthStr(month, 1))}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              title="Next month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={onJumpToday}
            className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
              isCurrentMonth
                ? 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
            }`}
          >
            Today
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {googleStatus?.connected ? (
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-300">
              <Link2 className="h-3.5 w-3.5" />
              Google Calendar Connected (Read-Only)
            </span>
            <button
              type="button"
              disabled={disconnecting}
              onClick={onDisconnectGoogle}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950/70 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-rose-500/40 hover:text-rose-300 disabled:opacity-50"
            >
              <Unlink className="h-3.5 w-3.5" />
              Disconnect
            </button>
          </div>
        ) : googleStatus?.configured && googleStatus.connectUrl ? (
          <a
            href={googleStatus.connectUrl}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 shadow-sm transition hover:bg-sky-400"
          >
            <Link2 className="h-3.5 w-3.5" />
            Connect Google Calendar (Read-Only)
          </a>
        ) : (
          <span
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs text-slate-400"
            title={googleStatus?.message ?? 'Configure Google OAuth credentials in .env'}
          >
            <Calendar className="h-3.5 w-3.5 text-slate-500" />
            Google Calendar: Add OAuth keys in <code className="text-slate-300">.env</code>
          </span>
        )}
      </div>
    </div>
  );
}
