import { Bell, BellOff, Calendar, ChevronLeft, ChevronRight, Plus, SlidersHorizontal } from 'lucide-react';
import {
  formatBillingMonthFriendly,
  getCurrentBillingMonth,
  shiftBillingMonth,
  supportsDesktopNotifications,
} from '../shared/expenseFormatters';

interface ExpensesMonthHeaderProps {
  billingMonth: string;
  notificationPermission: NotificationPermission | 'unsupported';
  onChangeMonth: (month: string) => void;
  onRequestNotifications: () => Promise<void>;
  onOpenAddBudget: () => void;
  onOpenAddTransaction: () => void;
}

export function ExpensesMonthHeader({
  billingMonth,
  notificationPermission,
  onChangeMonth,
  onRequestNotifications,
  onOpenAddBudget,
  onOpenAddTransaction,
}: ExpensesMonthHeaderProps) {
  const currentMonth = getCurrentBillingMonth();
  const isCurrentMonth = billingMonth === currentMonth;

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-5 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-bold tracking-tight text-white">Expenses &amp; Budgets</h2>
          <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-300">
            {formatBillingMonthFriendly(billingMonth)}
          </span>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-xl border border-slate-700 bg-slate-950/70 p-0.5">
            <button
              type="button"
              onClick={() => onChangeMonth(shiftBillingMonth(billingMonth, -1))}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              title="Previous month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <label className="relative flex items-center gap-1.5 px-2 text-xs font-medium text-slate-200">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              <input
                type="month"
                value={billingMonth}
                onChange={(e) => {
                  if (e.target.value) onChangeMonth(e.target.value);
                }}
                className="bg-transparent text-xs font-medium text-slate-200 focus:outline-none [color-scheme:dark]"
              />
            </label>
            <button
              type="button"
              onClick={() => onChangeMonth(shiftBillingMonth(billingMonth, 1))}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              title="Next month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {!isCurrentMonth && (
            <button
              type="button"
              onClick={() => onChangeMonth(currentMonth)}
              className="rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-800"
            >
              This Month
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {supportsDesktopNotifications() && (
          <button
            type="button"
            disabled={notificationPermission === 'granted' || notificationPermission === 'denied'}
            onClick={() => void onRequestNotifications()}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
              notificationPermission === 'granted'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                : notificationPermission === 'denied'
                  ? 'border-slate-800 bg-slate-950/60 text-slate-500'
                  : 'border-slate-700 bg-slate-950/60 text-slate-200 hover:border-amber-500/40 hover:bg-slate-900'
            }`}
            title={
              notificationPermission === 'denied'
                ? 'Desktop notifications were blocked in browser settings'
                : 'Send desktop notifications when a category budget threshold is crossed'
            }
          >
            {notificationPermission === 'denied' ? (
              <BellOff className="h-3.5 w-3.5" />
            ) : (
              <Bell className="h-3.5 w-3.5" />
            )}
            <span>
              {notificationPermission === 'granted'
                ? 'Desktop Alerts On'
                : notificationPermission === 'denied'
                  ? 'Alerts Blocked'
                  : 'Enable Desktop Alerts'}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenAddBudget}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950/70 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-800"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-amber-400" />
          Add Budget
        </button>

        <button
          type="button"
          onClick={onOpenAddTransaction}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 shadow-sm transition hover:bg-emerald-400"
        >
          <Plus className="h-4 w-4" />
          Add Expense
        </button>
      </div>
    </div>
  );
}
