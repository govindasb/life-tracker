import { Plus } from 'lucide-react';
import { StatusBadge } from '../../../shared/components/StatusBadge';
import type { HabitSummaryModel } from '../types/habit.types';

interface HabitToolbarProps {
  habits: HabitSummaryModel[];
  selectedHabitKey: string;
  onSelectHabit: (habitKey: string) => void;
  onOpenCreateModal: () => void;
}

export function HabitToolbar({
  habits,
  selectedHabitKey,
  onSelectHabit,
  onOpenCreateModal,
}: HabitToolbarProps) {
  const loggedCount = habits.filter((h) => h.loggedToday).length;

  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[260px]">
          <label
            htmlFor="habit-selector"
            className="mb-1.5 block text-xs font-medium text-slate-400"
          >
            Select Habit
          </label>
          <select
            id="habit-selector"
            value={selectedHabitKey}
            onChange={(e) => onSelectHabit(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm font-medium text-white outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
          >
            {habits.map((habit) => (
              <option key={habit.habitKey} value={habit.habitKey}>
                {habit.displayName}
              </option>
            ))}
          </select>
        </div>

        <div className="pb-1">
          <StatusBadge
            label={`${loggedCount} / ${habits.length} habits logged today`}
            tone={loggedCount === habits.length && habits.length > 0 ? 'success' : 'neutral'}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={onOpenCreateModal}
        className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-sm transition hover:bg-emerald-400"
      >
        <Plus className="h-4 w-4" />
        Create Habit
      </button>
    </div>
  );
}
