import { useState, type FormEvent } from 'react';
import { Loader2, X } from 'lucide-react';
import { getDefaultDateForMonth } from '../shared/expenseFormatters';
import type { ExpenseTransactionDto, TransactionFormValues } from '../types/expense.types';
import { validateTransactionForm } from '../validators/expenseValidator';

interface TransactionFormModalProps {
  billingMonth: string;
  availableCategories: string[];
  editingTransaction: ExpenseTransactionDto | null;
  onClose: () => void;
  onSubmit: (values: TransactionFormValues, editingId: number | null) => Promise<void>;
}

const CUSTOM_CATEGORY_SENTINEL = '__CUSTOM__';

function buildInitialValues(
  billingMonth: string,
  availableCategories: string[],
  editingTx: ExpenseTransactionDto | null,
): TransactionFormValues {
  if (editingTx) {
    return {
      txDate: editingTx.txDate,
      amount: String(editingTx.amount),
      category: editingTx.category,
      merchant: editingTx.merchant,
      notes: editingTx.notes ?? '',
    };
  }
  return {
    txDate: getDefaultDateForMonth(billingMonth),
    amount: '',
    category: availableCategories[0] ?? 'Other',
    merchant: '',
    notes: '',
  };
}

export function TransactionFormModal({
  billingMonth,
  availableCategories,
  editingTransaction,
  onClose,
  onSubmit,
}: TransactionFormModalProps) {
  const [values, setValues] = useState<TransactionFormValues>(() =>
    buildInitialValues(billingMonth, availableCategories, editingTransaction),
  );
  const initialIsCustom =
    editingTransaction !== null &&
    !availableCategories.some(
      (c) => c.toLowerCase() === editingTransaction.category.toLowerCase(),
    );
  const [usingCustomCategory, setUsingCustomCategory] = useState<boolean>(initialIsCustom);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const updateField = <K extends keyof TransactionFormValues>(
    field: K,
    value: TransactionFormValues[K],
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

    const validation = validateTransactionForm(values);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(values, editingTransaction?.id ?? null);
      onClose();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Unable to save transaction.');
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
              {editingTransaction ? 'Edit Expense' : 'Add Expense'}
            </h3>
            <p className="text-xs text-slate-400">
              Budget limits are automatically checked on save.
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
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300">Date</label>
              <input
                type="date"
                value={values.txDate}
                onChange={(e) => updateField('txDate', e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none [color-scheme:dark]"
              />
              {fieldErrors.txDate && (
                <p className="mt-1 text-xs text-rose-400">{fieldErrors.txDate}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">Amount ($)</label>
              <input
                type="number"
                step="any"
                min="0.01"
                placeholder="0.00"
                value={values.amount}
                onChange={(e) => updateField('amount', e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
                autoFocus
              />
              {fieldErrors.amount && (
                <p className="mt-1 text-xs text-rose-400">{fieldErrors.amount}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300">Category</label>
            <select
              value={usingCustomCategory ? CUSTOM_CATEGORY_SENTINEL : values.category}
              onChange={(e) => {
                if (e.target.value === CUSTOM_CATEGORY_SENTINEL) {
                  setUsingCustomCategory(true);
                  updateField('category', '');
                } else {
                  setUsingCustomCategory(false);
                  updateField('category', e.target.value);
                }
              }}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
            >
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
              <option value={CUSTOM_CATEGORY_SENTINEL}>+ Custom category...</option>
            </select>

            {usingCustomCategory && (
              <input
                type="text"
                placeholder="Enter custom category name"
                value={values.category}
                onChange={(e) => updateField('category', e.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            )}
            {fieldErrors.category && (
              <p className="mt-1 text-xs text-rose-400">{fieldErrors.category}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300">
              Merchant / Description
            </label>
            <input
              type="text"
              placeholder="e.g., Trader Joe's, Uber, Chipotle..."
              value={values.merchant}
              onChange={(e) => updateField('merchant', e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
            />
            {fieldErrors.merchant && (
              <p className="mt-1 text-xs text-rose-400">{fieldErrors.merchant}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300">Notes (optional)</label>
            <textarea
              rows={2}
              placeholder="Payment card, split details, notes..."
              value={values.notes}
              onChange={(e) => updateField('notes', e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
            />
            {fieldErrors.notes && (
              <p className="mt-1 text-xs text-rose-400">{fieldErrors.notes}</p>
            )}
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
              {editingTransaction ? 'Save Changes' : 'Add Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
