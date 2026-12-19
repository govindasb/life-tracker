import { Pencil, Plus, Trash2 } from 'lucide-react';
import { Card } from '../../../shared/components/Card';
import { StatusBadge } from '../../../shared/components/StatusBadge';
import { formatCurrency } from '../shared/expenseFormatters';
import type { CategoryBudgetProgressDto } from '../types/expense.types';

interface CategoryBudgetsGridProps {
  categories: CategoryBudgetProgressDto[];
  selectedCategoryFilter: string | null;
  deletingBudgetId: number | null;
  onToggleCategoryFilter: (category: string) => void;
  onEditBudget: (cat: CategoryBudgetProgressDto) => void;
  onDeleteBudget: (budgetId: number, category: string) => void;
  onSetBudgetForCategory: (category: string) => void;
}

export function CategoryBudgetsGrid({
  categories,
  selectedCategoryFilter,
  deletingBudgetId,
  onToggleCategoryFilter,
  onEditBudget,
  onDeleteBudget,
  onSetBudgetForCategory,
}: CategoryBudgetsGridProps) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold tracking-wider text-slate-200 uppercase">
            Category Budgets
          </h3>
          <p className="text-xs text-slate-400">
            Click any category card to filter the transactions table below
          </p>
        </div>
        {selectedCategoryFilter && (
          <button
            type="button"
            onClick={() => onToggleCategoryFilter(selectedCategoryFilter)}
            className="text-xs font-medium text-emerald-400 hover:text-emerald-300"
          >
            Clear filter ({selectedCategoryFilter})
          </button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((cat) => {
          const isSelected =
            selectedCategoryFilter !== null &&
            selectedCategoryFilter.toLowerCase() === cat.category.toLowerCase();

          const barTone =
            cat.status === 'EXCEEDED'
              ? 'bg-rose-500'
              : cat.status === 'WARNING'
                ? 'bg-amber-400'
                : cat.status === 'UNBUDGETED'
                  ? 'bg-slate-500'
                  : 'bg-emerald-500';

          const badgeTone =
            cat.status === 'EXCEEDED'
              ? 'error'
              : cat.status === 'WARNING'
                ? 'warning'
                : cat.status === 'UNBUDGETED'
                  ? 'neutral'
                  : 'success';

          const badgeLabel =
            cat.status === 'UNBUDGETED' ? 'No limit' : `${cat.utilizationPct}%`;

          const clampedPct = Math.min(100, Math.max(0, cat.utilizationPct));

          return (
            <Card
              key={cat.category}
              onClick={() => onToggleCategoryFilter(cat.category)}
              className={`flex flex-col justify-between space-y-3 ${
                isSelected ? 'border-emerald-500 ring-1 ring-emerald-500/40' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h4 className="truncate text-sm font-semibold text-white">{cat.category}</h4>
                  <p className="text-[11px] text-slate-500">
                    {cat.transactionCount} {cat.transactionCount === 1 ? 'tx' : 'txs'}
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  <StatusBadge label={badgeLabel} tone={badgeTone} />
                </div>
              </div>

              <div>
                <div className="flex items-baseline justify-between gap-1 text-xs">
                  <span className="text-base font-bold text-white">
                    {formatCurrency(cat.spentAmount)}
                  </span>
                  <span className="text-slate-400">
                    {cat.monthlyLimit !== null ? `/ ${formatCurrency(cat.monthlyLimit)}` : 'Unbudgeted'}
                  </span>
                </div>

                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${barTone}`}
                    style={{ width: cat.monthlyLimit !== null ? `${clampedPct}%` : '100%' }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-1 text-[11px]">
                <span
                  className={
                    cat.remainingAmount === null
                      ? 'text-slate-500'
                      : cat.remainingAmount < 0
                        ? 'font-medium text-rose-400'
                        : 'text-slate-400'
                  }
                >
                  {cat.remainingAmount === null
                    ? 'Set a monthly cap'
                    : cat.remainingAmount >= 0
                      ? `${formatCurrency(cat.remainingAmount)} left`
                      : `${formatCurrency(Math.abs(cat.remainingAmount))} over`}
                </span>

                <div
                  className="flex items-center gap-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  {cat.budgetId !== null ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onEditBudget(cat)}
                        className="rounded-md p-1 text-slate-400 transition hover:bg-slate-800 hover:text-white"
                        title={`Edit ${cat.category} budget`}
                      >
                        <Pencil className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={deletingBudgetId === cat.budgetId}
                        onClick={() => onDeleteBudget(cat.budgetId!, cat.category)}
                        className="rounded-md p-1 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-300 disabled:opacity-50"
                        title={`Delete ${cat.category} budget`}
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSetBudgetForCategory(cat.category)}
                      className="inline-flex items-center gap-0.5 rounded-md bg-slate-800 px-2 py-0.5 text-[11px] text-emerald-300 hover:bg-slate-700"
                    >
                      <Plus className="h-3 w-3" />
                      Limit
                    </button>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
