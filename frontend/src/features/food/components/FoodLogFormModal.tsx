import { useState, type FormEvent } from 'react';
import { Loader2, Sparkles, X } from 'lucide-react';
import {
  FOOD_CATEGORY_OPTIONS,
  FOOD_UNIT_OPTIONS,
  getCurrentTimeHHmm,
} from '../shared/foodFormatters';
import type {
  EstimateCaloriesResponseDto,
  FoodCategory,
  FoodFormValues,
  FoodLogDto,
  FoodUnit,
} from '../types/food.types';
import { validateFoodForm } from '../validators/foodValidator';

interface FoodLogFormModalProps {
  selectedDate: string;
  editingEntry: FoodLogDto | null;
  aiEstimationAvailable: boolean;
  onClose: () => void;
  onSubmit: (values: FoodFormValues, editingId: number | null) => Promise<void>;
  onEstimateCalories: (payload: {
    foodName: string;
    quantity: number;
    unit: FoodUnit;
    category: FoodCategory;
  }) => Promise<EstimateCaloriesResponseDto>;
}

function buildInitialValues(selectedDate: string, editingEntry: FoodLogDto | null): FoodFormValues {
  if (editingEntry) {
    return {
      consumedDate: editingEntry.consumedDate,
      consumedTime: editingEntry.consumedTime.slice(0, 5),
      foodName: editingEntry.foodName,
      quantity: String(editingEntry.quantity),
      unit: editingEntry.unit,
      estimatedCalories:
        editingEntry.estimatedCalories !== null ? String(editingEntry.estimatedCalories) : '',
      calorieSource: editingEntry.calorieSource,
      category: editingEntry.category,
      ateOut: editingEntry.ateOut,
      notes: editingEntry.notes ?? '',
    };
  }
  return {
    consumedDate: selectedDate,
    consumedTime: getCurrentTimeHHmm(),
    foodName: '',
    quantity: '1',
    unit: 'PLATE',
    estimatedCalories: '',
    calorieSource: 'MANUAL',
    category: 'MEAL',
    ateOut: false,
    notes: '',
  };
}

export function FoodLogFormModal({
  selectedDate,
  editingEntry,
  aiEstimationAvailable,
  onClose,
  onSubmit,
  onEstimateCalories,
}: FoodLogFormModalProps) {
  const [values, setValues] = useState<FoodFormValues>(() =>
    buildInitialValues(selectedDate, editingEntry),
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [estimating, setEstimating] = useState(false);
  const [estimateNotice, setEstimateNotice] = useState<string | null>(null);

  const updateField = <K extends keyof FoodFormValues>(field: K, value: FoodFormValues[K]) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleEstimate = async () => {
    setEstimateNotice(null);
    const qty = Number(values.quantity);
    if (!values.foodName.trim() || Number.isNaN(qty) || qty <= 0) {
      setEstimateNotice('Enter a food name and valid quantity before estimating calories.');
      return;
    }

    setEstimating(true);
    try {
      const response = await onEstimateCalories({
        foodName: values.foodName.trim(),
        quantity: qty,
        unit: values.unit,
        category: values.category,
      });
      if (response.estimatedCalories !== null) {
        setValues((prev) => ({
          ...prev,
          estimatedCalories: String(response.estimatedCalories),
          calorieSource: 'AI_ESTIMATE',
        }));
        setEstimateNotice(
          response.reasoning
            ? `AI estimate: ~${response.estimatedCalories} kcal (${response.reasoning})`
            : `AI estimate: ~${response.estimatedCalories} kcal`,
        );
      } else {
        setEstimateNotice(response.message ?? 'AI calorie estimation is unavailable right now.');
      }
    } catch (error) {
      setEstimateNotice(error instanceof Error ? error.message : 'Unable to estimate calories.');
    } finally {
      setEstimating(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validation = validateFoodForm(values);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(values, editingEntry?.id ?? null);
      onClose();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Failed to save food entry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white">
              {editingEntry ? 'Edit Food / Drink Entry' : 'Log Food / Drink'}
            </h3>
            <p className="text-xs text-slate-400">
              Record what you ate or drank, portion size, and optional calories.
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
                value={values.consumedDate}
                onChange={(e) => updateField('consumedDate', e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none [color-scheme:dark]"
              />
              {fieldErrors.consumedDate && (
                <p className="mt-1 text-xs text-rose-400">{fieldErrors.consumedDate}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300">Time</label>
              <input
                type="time"
                value={values.consumedTime}
                onChange={(e) => updateField('consumedTime', e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none [color-scheme:dark]"
              />
              {fieldErrors.consumedTime && (
                <p className="mt-1 text-xs text-rose-400">{fieldErrors.consumedTime}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300">Food or Drink Name</label>
            <input
              type="text"
              placeholder="e.g., Chicken biryani, Greek yogurt, IPA beer..."
              value={values.foodName}
              onChange={(e) => updateField('foodName', e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
              autoFocus
            />
            {fieldErrors.foodName && (
              <p className="mt-1 text-xs text-rose-400">{fieldErrors.foodName}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300">Quantity</label>
              <input
                type="number"
                step="any"
                min="0.01"
                value={values.quantity}
                onChange={(e) => updateField('quantity', e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
              {fieldErrors.quantity && (
                <p className="mt-1 text-xs text-rose-400">{fieldErrors.quantity}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">Unit</label>
              <select
                value={values.unit}
                onChange={(e) => updateField('unit', e.target.value as FoodUnit)}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
              >
                {FOOD_UNIT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300">Category</label>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {FOOD_CATEGORY_OPTIONS.map((cat) => {
                const selected = values.category === cat.value;
                return (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => updateField('category', cat.value)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                      selected
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                        : 'border-slate-700 bg-slate-950 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-xs font-medium text-slate-300">
                Estimated Calories (optional)
              </label>
              <button
                type="button"
                disabled={estimating}
                onClick={() => void handleEstimate()}
                className="inline-flex items-center gap-1 rounded-lg border border-violet-500/30 bg-violet-500/10 px-2.5 py-1 text-xs font-medium text-violet-300 transition hover:bg-violet-500/20 disabled:opacity-50"
                title={
                  aiEstimationAvailable
                    ? 'Estimate calories using Gemini Flash'
                    : 'Set GEMINI_API_KEY in .env to enable AI calorie estimation'
                }
              >
                {estimating ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Sparkles className="h-3 w-3" />
                )}
                <span>Estimate with AI</span>
              </button>
            </div>
            <input
              type="number"
              min="0"
              step="1"
              placeholder={
                values.unit === 'KCAL'
                  ? 'Auto-filled from quantity when unit is kcal'
                  : 'Leave blank or click Estimate with AI'
              }
              value={values.estimatedCalories}
              onChange={(e) => {
                updateField('estimatedCalories', e.target.value);
                updateField('calorieSource', 'MANUAL');
              }}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
            />
            {fieldErrors.estimatedCalories && (
              <p className="mt-1 text-xs text-rose-400">{fieldErrors.estimatedCalories}</p>
            )}
            {estimateNotice && (
              <p className="mt-1.5 text-xs text-violet-300">{estimateNotice}</p>
            )}
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-950/60 px-3.5 py-2.5">
            <input
              type="checkbox"
              checked={values.ateOut}
              onChange={(e) => updateField('ateOut', e.target.checked)}
              className="h-4 w-4 rounded border-slate-600 bg-slate-900 accent-emerald-500"
            />
            <div>
              <span className="text-xs font-medium text-slate-200">Ate out / takeout</span>
              <p className="text-[11px] text-slate-500">
                Flags today&apos;s &ldquo;Ate Out&rdquo; habit if not already logged
              </p>
            </div>
          </label>

          <div>
            <label className="block text-xs font-medium text-slate-300">Notes (optional)</label>
            <textarea
              rows={2}
              placeholder="Restaurant name, macros, how you felt..."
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
              {editingEntry ? 'Save Changes' : 'Save Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
