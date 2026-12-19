import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { CreateHabitInput, HabitPolarity } from '../types/habit.types';

interface CreateHabitModalProps {
  isOpen: boolean;
  submitting: boolean;
  error: string | null;
  onClose: () => void;
  onCreate: (input: CreateHabitInput) => Promise<void>;
}

export function CreateHabitModal({
  isOpen,
  submitting,
  error,
  onClose,
  onCreate,
}: CreateHabitModalProps) {
  const [displayName, setDisplayName] = useState('');
  const [polarity, setPolarity] = useState<HabitPolarity>('POSITIVE');

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onCreate({ displayName, polarity });
    setDisplayName('');
    setPolarity('POSITIVE');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Create New Habit</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
          <div>
            <label htmlFor="habit-name-input" className="block text-xs font-medium text-slate-300">
              Habit Name
            </label>
            <input
              id="habit-name-input"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g., Meditate, Read 20 Pages, No Junk Food"
              maxLength={100}
              autoFocus
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-300">Habit Polarity</span>
            <div className="mt-1.5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setPolarity('POSITIVE')}
                className={`rounded-xl border p-3 text-left transition ${
                  polarity === 'POSITIVE'
                    ? 'border-emerald-500 bg-emerald-500/10'
                    : 'border-slate-700 bg-slate-950 hover:border-slate-600'
                }`}
              >
                <p className="text-sm font-semibold text-white">Build (Positive)</p>
                <p className="mt-0.5 text-xs text-slate-400">Yes = Green, No = Red</p>
              </button>

              <button
                type="button"
                onClick={() => setPolarity('NEGATIVE')}
                className={`rounded-xl border p-3 text-left transition ${
                  polarity === 'NEGATIVE'
                    ? 'border-amber-500 bg-amber-500/10'
                    : 'border-slate-700 bg-slate-950 hover:border-slate-600'
                }`}
              >
                <p className="text-sm font-semibold text-white">Avoid (Negative)</p>
                <p className="mt-0.5 text-xs text-slate-400">No = Green, Yes = Red</p>
              </button>
            </div>
          </div>

          {error && (
            <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
            >
              {submitting ? 'Creating...' : 'Create Habit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
