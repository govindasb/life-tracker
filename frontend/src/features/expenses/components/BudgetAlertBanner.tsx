import { AlertTriangle, ShieldAlert, X } from 'lucide-react';
import { formatCurrency } from '../shared/expenseFormatters';
import type { BudgetAlertDto } from '../types/expense.types';

interface BudgetAlertBannerProps {
  alerts: BudgetAlertDto[];
  acknowledgingId: number | null;
  onAcknowledge: (id: number) => void;
}

export function BudgetAlertBanner({
  alerts,
  acknowledgingId,
  onAcknowledge,
}: BudgetAlertBannerProps) {
  if (alerts.length === 0) return null;

  return (
    <div className="space-y-2">
      {alerts.map((alert) => {
        const isExceeded = alert.thresholdType === 'EXCEEDED';
        return (
          <div
            key={alert.id}
            className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs ${
              isExceeded
                ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {isExceeded ? (
                <ShieldAlert className="h-4 w-4 shrink-0 text-rose-400" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
              )}
              <span>
                <strong className="font-semibold">
                  {isExceeded ? 'Budget Exceeded' : 'Approaching Limit'} — {alert.category}:
                </strong>{' '}
                {formatCurrency(alert.spentAmount)} spent of {formatCurrency(alert.limitAmount)} monthly limit.
              </span>
            </div>

            <button
              type="button"
              disabled={acknowledgingId === alert.id}
              onClick={() => onAcknowledge(alert.id)}
              className="rounded-lg p-1 opacity-80 transition hover:bg-slate-950/30 hover:opacity-100 disabled:opacity-40"
              title="Dismiss alert"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
