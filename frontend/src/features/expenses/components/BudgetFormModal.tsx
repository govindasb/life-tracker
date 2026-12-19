import { useState, type FormEvent } from 'react';
import { Loader2, X } from 'lucide-react';
import type { BudgetFormValues, CategoryBudgetProgressDto } from '../types/expense.types';
import { validateBudgetForm } from '../validators/expenseValidator';

interface BudgetFormModalProps {
  editingBudget: CategoryBudgetProgressDto | null;
  prefillCategory?: string;
  onClose: () => void;
  onSubmit: (values: BudgetFormValues, editingBudgetId: number | null) => Promise<void>;
}

export function BudgetFormModal({
  editingBudget,
  prefillCategory,
  onClose,
  onSubmit,
}: BudgetFormModalProps) {
  const [values, setValues] = useState<BudgetFormValues>(() => ({
    category: editingBudget?.category ?? prefillCategory ?? '',
    monthlyLimit:
      editingBudget?.monthlyLimit !== null && editingBudget?.monthlyLimit !== undefined
        ? String(editingBudget.monthlyLimit)
        : '',
    warningThresholdPct: String(editingBudget?.warningThresholdPct ?? 80),
  }));

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const updateField = <K extends keyof BudgetFormValues>(
    field: K,
    value: BudgetFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validation = validateBudgetForm(values);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(values, editingBudget?.budgetId ?? null);
      onClose();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Unable to save budget.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white">
              {editingBudget?.budgetId ? 'Edit Category Budget' : 'Add Category Budget'}
            </h3>
            <p className="text-xs text-slate-400">
              Set a monthly cap and warning threshold percentage.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300">Category Name</label>
            <input
              type="text"
              placeholder="e.g., Coffee, Subscriptions, Travel..."
              value={values.category}
              onChange={(e) => updateField('category', e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
              autoFocus
            />
            {fieldErrors.category && (
              <p className="mt-1 text-xs text-rose-400">{fieldErrors.category}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Monthly Limit ($)
              </label>
              <input
                type="number"
                step="any"
                min="0.01"
                placeholder="250"
                value={values.monthlyLimit}
                onChange={(e) => updateField('monthlyLimit', e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
              />
              {fieldErrors.monthlyLimit && (
                <p className="mt-1 text-xs text-rose-400">{fieldErrors.monthlyLimit}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">
                Warning Alert (%)
              </label>
              <input
                type="number"
                step="1"
                min="1"
                max="100"
                value={values.warningThresholdPct}
                onChange={(e) => updateField('warningThresholdPct', e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
              {fieldErrors.warningThresholdPct && (
                <p className="mt-1 text-xs text-rose-400">{fieldErrors.warningThresholdPct}</p>
              )}
            </div>
          </div>

          {submitError && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-300">
              {submitError}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2 text-xs font-medium text-slate-200 transition hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {editingBudget?.budgetId ? 'Save Budget' : 'Create Budget'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
