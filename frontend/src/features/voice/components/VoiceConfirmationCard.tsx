import {
  BookOpen,
  Check,
  Flame,
  Loader2,
  Plus,
  Trash2,
  Utensils,
  Wallet,
} from 'lucide-react';
import { Card } from '../../../shared/components/Card';
import { DIARY_ENTRY_TYPES } from '../../diary/shared/diaryFormatters';
import type { DiaryEntryType } from '../../diary/types/diary.types';
import { FOOD_CATEGORY_OPTIONS, FOOD_UNIT_OPTIONS } from '../../food/shared/foodFormatters';
import type { FoodCategory, FoodUnit } from '../../food/types/food.types';
import { getLocalNowHHmm, getLocalTodayIso } from '../shared/speechRecognition';
import type {
  VoiceCommitPayloadDto,
  VoiceDraftDiary,
  VoiceDraftExpense,
  VoiceDraftFood,
  VoiceDraftHabit,
  VoiceHabitOptionDto,
} from '../types/voice.types';

interface VoiceConfirmationCardProps {
  summary: string | null;
  draft: VoiceCommitPayloadDto;
  habitOptions: VoiceHabitOptionDto[];
  budgetCategories: string[];
  committing: boolean;
  onChangeDraft: (next: VoiceCommitPayloadDto) => void;
  onDiscard: () => void;
  onConfirmSave: () => void;
}

export function VoiceConfirmationCard({
  summary,
  draft,
  habitOptions,
  budgetCategories,
  committing,
  onChangeDraft,
  onDiscard,
  onConfirmSave,
}: VoiceConfirmationCardProps) {
  const totalItems =
    draft.habits.length +
    draft.foodLogs.length +
    draft.expenses.length +
    draft.diaryEntries.length;

  const updateHabit = (idx: number, patch: Partial<VoiceDraftHabit>) => {
    const next = draft.habits.map((item, i) => (i === idx ? { ...item, ...patch } : item));
    onChangeDraft({ ...draft, habits: next });
  };

  const updateFood = (idx: number, patch: Partial<VoiceDraftFood>) => {
    const next = draft.foodLogs.map((item, i) => (i === idx ? { ...item, ...patch } : item));
    onChangeDraft({ ...draft, foodLogs: next });
  };

  const updateExpense = (idx: number, patch: Partial<VoiceDraftExpense>) => {
    const next = draft.expenses.map((item, i) => (i === idx ? { ...item, ...patch } : item));
    onChangeDraft({ ...draft, expenses: next });
  };

  const updateDiary = (idx: number, patch: Partial<VoiceDraftDiary>) => {
    const next = draft.diaryEntries.map((item, i) => (i === idx ? { ...item, ...patch } : item));
    onChangeDraft({ ...draft, diaryEntries: next });
  };

  const today = getLocalTodayIso();
  const nowTime = getLocalNowHHmm();

  return (
    <Card className="space-y-6 border-violet-500/30">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-violet-400 uppercase">
            Confirmation Card — Review Before Saving
          </p>
          <h3 className="mt-0.5 text-lg font-bold text-white">
            {totalItems} {totalItems === 1 ? 'item' : 'items'} ready to commit
          </h3>
          {summary && <p className="mt-1 text-xs text-slate-400">{summary}</p>}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onDiscard}
            className="rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:bg-slate-800"
          >
            Discard
          </button>
          <button
            type="button"
            disabled={committing || totalItems === 0}
            onClick={onConfirmSave}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 shadow-sm transition hover:bg-emerald-400 disabled:opacity-50"
          >
            {committing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Check className="h-4 w-4" />
            )}
            {committing ? 'Saving...' : 'Confirm & Save All'}
          </button>
        </div>
      </div>

      {/* 1. Habits */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-emerald-300 uppercase">
            <Flame className="h-3.5 w-3.5" />
            Habits ({draft.habits.length})
          </div>
          <button
            type="button"
            onClick={() =>
              onChangeDraft({
                ...draft,
                habits: [
                  ...draft.habits,
                  {
                    habitKey: habitOptions[0]?.habitKey ?? 'workout',
                    logDate: today,
                    completed: true,
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-300 hover:border-emerald-500/40 hover:text-emerald-300"
          >
            <Plus className="h-3 w-3" />
            Add Habit
          </button>
        </div>

        {draft.habits.length === 0 ? (
          <p className="text-xs text-slate-500">No habit updates detected.</p>
        ) : (
          <div className="space-y-2">
            {draft.habits.map((h, idx) => (
              <div
                key={idx}
                className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/60 p-2.5 text-xs"
              >
                <select
                  value={h.habitKey}
                  onChange={(e) => updateHabit(idx, { habitKey: e.target.value })}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                >
                  {habitOptions.map((opt) => (
                    <option key={opt.habitKey} value={opt.habitKey}>
                      {opt.displayName}
                    </option>
                  ))}
                </select>

                <div className="inline-flex rounded-lg border border-slate-700 bg-slate-900 p-0.5">
                  <button
                    type="button"
                    onClick={() => updateHabit(idx, { completed: true })}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                      h.completed ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'
                    }`}
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => updateHabit(idx, { completed: false })}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                      !h.completed ? 'bg-rose-500 text-white' : 'text-slate-400'
                    }`}
                  >
                    No
                  </button>
                </div>

                <input
                  type="date"
                  value={h.logDate}
                  onChange={(e) => updateHabit(idx, { logDate: e.target.value })}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-200 [color-scheme:dark]"
                />

                <button
                  type="button"
                  onClick={() =>
                    onChangeDraft({
                      ...draft,
                      habits: draft.habits.filter((_, i) => i !== idx),
                    })
                  }
                  className="ml-auto rounded-lg p-1.5 text-slate-500 hover:bg-rose-500/15 hover:text-rose-300"
                  title="Remove habit"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 2. Food & Drink */}
      <section className="space-y-2.5 border-t border-slate-800/80 pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-orange-300 uppercase">
            <Utensils className="h-3.5 w-3.5" />
            Food &amp; Drink ({draft.foodLogs.length})
          </div>
          <button
            type="button"
            onClick={() =>
              onChangeDraft({
                ...draft,
                foodLogs: [
                  ...draft.foodLogs,
                  {
                    consumedDate: today,
                    consumedTime: nowTime,
                    foodName: '',
                    quantity: 1,
                    unit: 'SERVING',
                    estimatedCalories: null,
                    category: 'MEAL',
                    ateOut: false,
                    notes: null,
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-300 hover:border-orange-500/40 hover:text-orange-300"
          >
            <Plus className="h-3 w-3" />
            Add Food
          </button>
        </div>

        {draft.foodLogs.length === 0 ? (
          <p className="text-xs text-slate-500">No food or drink entries detected.</p>
        ) : (
          <div className="space-y-2">
            {draft.foodLogs.map((food, idx) => (
              <div
                key={idx}
                className="grid gap-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-xs sm:grid-cols-12"
              >
                <input
                  type="text"
                  placeholder="Food or drink name"
                  value={food.foodName}
                  onChange={(e) => updateFood(idx, { foodName: e.target.value })}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white sm:col-span-4"
                />
                <input
                  type="number"
                  step="any"
                  min="0.01"
                  value={food.quantity}
                  onChange={(e) => updateFood(idx, { quantity: Number(e.target.value) })}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-white sm:col-span-2"
                  title="Quantity"
                />
                <select
                  value={food.unit}
                  onChange={(e) => updateFood(idx, { unit: e.target.value as FoodUnit })}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-white sm:col-span-2"
                >
                  {FOOD_UNIT_OPTIONS.map((u) => (
                    <option key={u.value} value={u.value}>
                      {u.label}
                    </option>
                  ))}
                </select>
                <select
                  value={food.category}
                  onChange={(e) => updateFood(idx, { category: e.target.value as FoodCategory })}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-white sm:col-span-2"
                >
                  {FOOD_CATEGORY_OPTIONS.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min="0"
                  step="1"
                  placeholder="kcal"
                  value={food.estimatedCalories ?? ''}
                  onChange={(e) =>
                    updateFood(idx, {
                      estimatedCalories:
                        e.target.value === '' ? null : Number.parseInt(e.target.value, 10),
                    })
                  }
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-white sm:col-span-2"
                />

                <div className="flex flex-wrap items-center gap-2 sm:col-span-12">
                  <input
                    type="date"
                    value={food.consumedDate}
                    onChange={(e) => updateFood(idx, { consumedDate: e.target.value })}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-slate-200 [color-scheme:dark]"
                  />
                  <input
                    type="time"
                    value={food.consumedTime.slice(0, 5)}
                    onChange={(e) => updateFood(idx, { consumedTime: e.target.value })}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-slate-200 [color-scheme:dark]"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 text-slate-300">
                    <input
                      type="checkbox"
                      checked={food.ateOut}
                      onChange={(e) => updateFood(idx, { ateOut: e.target.checked })}
                      className="accent-emerald-500"
                    />
                    Ate out
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeDraft({
                        ...draft,
                        foodLogs: draft.foodLogs.filter((_, i) => i !== idx),
                      })
                    }
                    className="ml-auto rounded-lg p-1 text-slate-500 hover:bg-rose-500/15 hover:text-rose-300"
                    title="Remove food item"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. Expenses */}
      <section className="space-y-2.5 border-t border-slate-800/80 pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-amber-300 uppercase">
            <Wallet className="h-3.5 w-3.5" />
            Expenses ({draft.expenses.length})
          </div>
          <button
            type="button"
            onClick={() =>
              onChangeDraft({
                ...draft,
                expenses: [
                  ...draft.expenses,
                  {
                    txDate: today,
                    amount: 0,
                    category: budgetCategories[0] ?? 'Other',
                    merchant: '',
                    notes: null,
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-300 hover:border-amber-500/40 hover:text-amber-300"
          >
            <Plus className="h-3 w-3" />
            Add Expense
          </button>
        </div>

        {draft.expenses.length === 0 ? (
          <p className="text-xs text-slate-500">No expenses detected.</p>
        ) : (
          <div className="space-y-2">
            {draft.expenses.map((exp, idx) => (
              <div
                key={idx}
                className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/60 p-2.5 text-xs"
              >
                <input
                  type="text"
                  placeholder="Merchant"
                  value={exp.merchant}
                  onChange={(e) => updateExpense(idx, { merchant: e.target.value })}
                  className="min-w-[140px] flex-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
                />
                <input
                  type="number"
                  step="any"
                  min="0.01"
                  placeholder="Amount"
                  value={exp.amount || ''}
                  onChange={(e) => updateExpense(idx, { amount: Number(e.target.value) })}
                  className="w-24 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
                />
                <select
                  value={
                    budgetCategories.includes(exp.category)
                      ? exp.category
                      : budgetCategories[0] ?? exp.category
                  }
                  onChange={(e) => updateExpense(idx, { category: e.target.value })}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
                >
                  {budgetCategories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                  {!budgetCategories.includes(exp.category) && (
                    <option value={exp.category}>{exp.category}</option>
                  )}
                </select>
                <input
                  type="date"
                  value={exp.txDate}
                  onChange={(e) => updateExpense(idx, { txDate: e.target.value })}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-slate-200 [color-scheme:dark]"
                />
                <button
                  type="button"
                  onClick={() =>
                    onChangeDraft({
                      ...draft,
                      expenses: draft.expenses.filter((_, i) => i !== idx),
                    })
                  }
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-500/15 hover:text-rose-300"
                  title="Remove expense"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. Diary Entries */}
      <section className="space-y-2.5 border-t border-slate-800/80 pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-sky-300 uppercase">
            <BookOpen className="h-3.5 w-3.5" />
            Diary Entries ({draft.diaryEntries.length})
          </div>
          <button
            type="button"
            onClick={() =>
              onChangeDraft({
                ...draft,
                diaryEntries: [
                  ...draft.diaryEntries,
                  {
                    logDate: today,
                    entryTime: nowTime,
                    entryType: 'NOTE',
                    moodScore: null,
                    content: '',
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-300 hover:border-sky-500/40 hover:text-sky-300"
          >
            <Plus className="h-3 w-3" />
            Add Diary Entry
          </button>
        </div>

        {draft.diaryEntries.length === 0 ? (
          <p className="text-xs text-slate-500">No diary notes or mood updates detected.</p>
        ) : (
          <div className="space-y-2">
            {draft.diaryEntries.map((d, idx) => (
              <div
                key={idx}
                className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-xs"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={d.entryType}
                    onChange={(e) =>
                      updateDiary(idx, { entryType: e.target.value as DiaryEntryType })
                    }
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-white"
                  >
                    {DIARY_ENTRY_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>

                  <input
                    type="date"
                    value={d.logDate}
                    onChange={(e) => updateDiary(idx, { logDate: e.target.value })}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-slate-200 [color-scheme:dark]"
                  />
                  <input
                    type="time"
                    value={d.entryTime.slice(0, 5)}
                    onChange={(e) => updateDiary(idx, { entryTime: e.target.value })}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-slate-200 [color-scheme:dark]"
                  />

                  <select
                    value={d.moodScore ?? ''}
                    onChange={(e) =>
                      updateDiary(idx, {
                        moodScore:
                          e.target.value === '' ? null : Number.parseInt(e.target.value, 10),
                      })
                    }
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-slate-200"
                  >
                    <option value="">No mood</option>
                    <option value="1">Mood 1/5</option>
                    <option value="2">Mood 2/5</option>
                    <option value="3">Mood 3/5</option>
                    <option value="4">Mood 4/5</option>
                    <option value="5">Mood 5/5</option>
                  </select>

                  <button
                    type="button"
                    onClick={() =>
                      onChangeDraft({
                        ...draft,
                        diaryEntries: draft.diaryEntries.filter((_, i) => i !== idx),
                      })
                    }
                    className="ml-auto rounded-lg p-1 text-slate-500 hover:bg-rose-500/15 hover:text-rose-300"
                    title="Remove diary entry"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <textarea
                  rows={2}
                  placeholder="Diary note..."
                  value={d.content ?? ''}
                  onChange={(e) => updateDiary(idx, { content: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white placeholder:text-slate-500"
                />
              </div>
            ))}
          </div>
        )}
      </section>
    </Card>
  );
}
