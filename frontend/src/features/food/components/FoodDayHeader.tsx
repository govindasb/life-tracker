import { useState } from 'react';
import { Calendar, Check, ChevronLeft, ChevronRight, Pencil, Plus, Target, X } from 'lucide-react';
import { formatIsoDateFriendly, getTodayIsoDate, shiftIsoDate } from '../shared/foodFormatters';

interface FoodDayHeaderProps {
  selectedDate: string;
  dailyCalorieTarget: number;
  onChangeDate: (date: string) => void;
  onSaveTarget: (rawTarget: string) => Promise<void>;
  onOpenAddModal: () => void;
}

export function FoodDayHeader({
  selectedDate,
  dailyCalorieTarget,
  onChangeDate,
  onSaveTarget,
  onOpenAddModal,
}: FoodDayHeaderProps) {
  const todayIso = getTodayIsoDate();
  const isToday = selectedDate === todayIso;

  const [editingTarget, setEditingTarget] = useState(false);
  const [targetInput, setTargetInput] = useState(String(dailyCalorieTarget));
  const [targetError, setTargetError] = useState<string | null>(null);
  const [savingTarget, setSavingTarget] = useState(false);

  const handleStartEditTarget = () => {
    setTargetInput(String(dailyCalorieTarget));
    setTargetError(null);
    setEditingTarget(true);
  };

  const handleConfirmTarget = async () => {
    setSavingTarget(true);
    setTargetError(null);
    try {
      await onSaveTarget(targetInput);
      setEditingTarget(false);
    } catch (error) {
      setTargetError(error instanceof Error ? error.message : 'Unable to save target');
    } finally {
      setSavingTarget(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-bold tracking-tight text-white">Food &amp; Drink Log</h2>
          <span className="rounded-full border border-orange-500/30 bg-orange-500/10 px-2.5 py-0.5 text-xs font-medium text-orange-300">
            {formatIsoDateFriendly(selectedDate)}
          </span>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-xl border border-slate-700 bg-slate-950/70 p-0.5">
            <button
              type="button"
              onClick={() => onChangeDate(shiftIsoDate(selectedDate, -1))}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              title="Previous day"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <label className="relative flex items-center gap-1.5 px-2 text-xs font-medium text-slate-200">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  if (e.target.value) onChangeDate(e.target.value);
                }}
                className="bg-transparent text-xs font-medium text-slate-200 focus:outline-none [color-scheme:dark]"
              />
            </label>
            <button
              type="button"
              onClick={() => onChangeDate(shiftIsoDate(selectedDate, 1))}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              title="Next day"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {!isToday && (
            <button
              type="button"
              onClick={() => onChangeDate(todayIso)}
              className="rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-800"
            >
              Today
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex flex-col items-end">
          {editingTarget ? (
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950/80 px-2.5 py-1.5">
              <Target className="h-3.5 w-3.5 text-orange-400" />
              <input
                type="number"
                min={500}
                max={10000}
                step={1}
                value={targetInput}
                onChange={(e) => setTargetInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') void handleConfirmTarget();
                  if (e.key === 'Escape') setEditingTarget(false);
                }}
                className="w-20 bg-transparent text-xs font-semibold text-white focus:outline-none"
                aria-label="Daily calorie target"
              />
              <span className="text-xs text-slate-400">kcal</span>
              <button
                type="button"
                disabled={savingTarget}
                onClick={() => void handleConfirmTarget()}
                className="rounded-md bg-emerald-500/20 p-1 text-emerald-300 transition hover:bg-emerald-500/30 disabled:opacity-50"
                title="Save daily target"
              >
                <Check className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setEditingTarget(false)}
                className="rounded-md p-1 text-slate-400 transition hover:bg-slate-800 hover:text-slate-200"
                title="Cancel"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleStartEditTarget}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950/60 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-orange-500/40 hover:bg-slate-900"
              title="Edit daily calorie target"
            >
              <Target className="h-3.5 w-3.5 text-orange-400" />
              <span>Target: {dailyCalorieTarget.toLocaleString()} kcal</span>
              <Pencil className="h-3 w-3 text-slate-500" />
            </button>
          )}
          {targetError && <span className="mt-1 text-xs text-rose-400">{targetError}</span>}
        </div>

        <button
          type="button"
          onClick={onOpenAddModal}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 shadow-sm transition hover:bg-emerald-400"
        >
          <Plus className="h-4 w-4" />
          Log Food / Drink
        </button>
      </div>
    </div>
  );
}
