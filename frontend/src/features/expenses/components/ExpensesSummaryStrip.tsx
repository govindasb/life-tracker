import { PiggyBank, Receipt, Wallet } from 'lucide-react';
import { Card } from '../../../shared/components/Card';
import { StatusBadge } from '../../../shared/components/StatusBadge';
import { formatCurrency } from '../shared/expenseFormatters';

interface ExpensesSummaryStripProps {
  totalSpent: number;
  totalBudgeted: number;
  remainingBudget: number;
  overallUtilizationPct: number;
  transactionCount: number;
}

export function ExpensesSummaryStrip({
  totalSpent,
  totalBudgeted,
  remainingBudget,
  overallUtilizationPct,
  transactionCount,
}: ExpensesSummaryStripProps) {
  const clampedPct = Math.min(100, Math.max(0, overallUtilizationPct));
  const barTone =
    overallUtilizationPct >= 100
      ? 'bg-rose-500'
      : overallUtilizationPct >= 80
        ? 'bg-amber-400'
        : 'bg-emerald-500';
  const badgeTone =
    overallUtilizationPct >= 100
      ? 'error'
      : overallUtilizationPct >= 80
        ? 'warning'
        : 'success';

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Spent</span>
            <Receipt className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white">{formatCurrency(totalSpent)}</p>
          <p className="mt-1 text-xs text-slate-500">
            {transactionCount} {transactionCount === 1 ? 'transaction' : 'transactions'} this month
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Monthly Budget</span>
            <Wallet className="h-4 w-4 text-sky-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white">{formatCurrency(totalBudgeted)}</p>
          <p className="mt-1 text-xs text-slate-500">Sum of active category limits</p>
        </Card>

        <Card>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{remainingBudget >= 0 ? 'Remaining Budget' : 'Over Budget'}</span>
            <PiggyBank className={`h-4 w-4 ${remainingBudget >= 0 ? 'text-emerald-400' : 'text-rose-400'}`} />
          </div>
          <p className={`mt-2 text-2xl font-bold ${remainingBudget >= 0 ? 'text-white' : 'text-rose-400'}`}>
            {formatCurrency(Math.abs(remainingBudget))}
          </p>
          <div className="mt-1.5 flex items-center justify-between">
            <span className="text-xs text-slate-500">Overall utilization</span>
            <StatusBadge label={`${overallUtilizationPct}%`} tone={badgeTone} />
          </div>
        </Card>
      </div>

      {totalBudgeted > 0 && (
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className={`h-full rounded-full transition-all duration-300 ${barTone}`}
            style={{ width: `${clampedPct}%` }}
          />
        </div>
      )}
    </div>
  );
}
