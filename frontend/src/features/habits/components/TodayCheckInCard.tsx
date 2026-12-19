import { useEffect, useState } from 'react';
import { CheckCircle2, Lock, ShieldCheck, XCircle } from 'lucide-react';
import { Card } from '../../../shared/components/Card';
import { StatusBadge } from '../../../shared/components/StatusBadge';
import type { HabitHeatmapModel } from '../types/habit.types';

interface TodayCheckInCardProps {
  heatmap: HabitHeatmapModel;
  submitting: boolean;
  error: string | null;
  onConfirmLog: (completed: boolean) => Promise<void>;
}

export function TodayCheckInCard({
  heatmap,
  submitting,
  error,
  onConfirmLog,
}: TodayCheckInCardProps) {
  const [selectedValue, setSelectedValue] = useState<boolean | null>(null);
  const [confirming, setConfirming] = useState(false);

  // Reset local toggle & attestation state whenever user switches habit or year
  useEffect(() => {
    setSelectedValue(null);
    setConfirming(false);
  }, [heatmap.habit.habitKey, heatmap.year, heatmap.lockedForToday]);

  const { habit, lockedForToday, todayCompleted, today, isCurrentYear } = heatmap;
  const polarityHint =
    habit.polarity === 'POSITIVE'
      ? 'Positive habit — Yes counts as green (on track)'
      : 'Avoidance habit — No counts as green (on track), Yes counts as red';

  const statusBadgeLabel =
    lockedForToday && todayCompleted !== null
      ? `Logged Today: ${todayCompleted ? 'Yes' : 'No'}`
      : 'Pending Today';
  const statusBadgeTone =
    lockedForToday && todayCompleted !== null
      ? habit.isWin(todayCompleted)
        ? 'success'
        : 'error'
      : 'warning';

  const handleToggleChoice = (choice: boolean) => {
    setSelectedValue(choice);
    setConfirming(true);
  };

  const handleConfirm = async () => {
    if (selectedValue === null) return;
    await onConfirmLog(selectedValue);
  };

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="text-lg font-semibold text-white">{habit.displayName}</h3>
            <StatusBadge
              label={habit.polarity === 'POSITIVE' ? 'Build Habit' : 'Avoidance Habit'}
              tone="neutral"
            />
            <StatusBadge label={statusBadgeLabel} tone={statusBadgeTone} />
          </div>
          <p className="mt-1 text-xs text-slate-400">{polarityHint}</p>
        </div>

        <StatusBadge label={`Today: ${today}`} tone="neutral" />
      </div>

      <div className="mt-5 border-t border-slate-800 pt-5">
        {!isCurrentYear ? (
          <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm text-slate-400">
            <Lock className="h-4 w-4 shrink-0 text-slate-500" />
            <span>
              Viewing historical year <strong className="text-slate-200">{heatmap.year}</strong>. Switch
              back to the current year to log today&apos;s entry.
            </span>
          </div>
        ) : lockedForToday && todayCompleted !== null ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3.5">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                  habit.isWin(todayCompleted)
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'bg-rose-500/15 text-rose-400'
                }`}
              >
                <Lock className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">
                  Logged for today:{' '}
                  <span className={habit.isWin(todayCompleted) ? 'text-emerald-400' : 'text-rose-400'}>
                    {todayCompleted ? 'Yes' : 'No'}
                  </span>
                </p>
                <p className="text-xs text-slate-400">
                  Today&apos;s check-in is locked to keep your log authentic.
                </p>
              </div>
            </div>
            <StatusBadge
              label={habit.isWin(todayCompleted) ? 'On Track' : 'Logged'}
              tone={habit.isWin(todayCompleted) ? 'success' : 'error'}
            />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-slate-200">
                  Log today&apos;s status for <span className="text-white">{habit.displayName}</span>
                </p>
                <p className="text-xs text-slate-400">
                  Select Yes or No, then confirm to permanently lock today&apos;s entry.
                </p>
              </div>

              <div className="inline-flex rounded-xl border border-slate-700 bg-slate-950 p-1">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleToggleChoice(true)}
                  className={`inline-flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-semibold transition ${
                    selectedValue === true
                      ? habit.polarity === 'POSITIVE'
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-rose-500 text-white'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Yes
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleToggleChoice(false)}
                  className={`inline-flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-semibold transition ${
                    selectedValue === false
                      ? habit.polarity === 'NEGATIVE'
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-rose-500 text-white'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <XCircle className="h-4 w-4" />
                  No
                </button>
              </div>
            </div>

            {confirming && selectedValue !== null && (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3.5">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                  <div>
                    <p className="text-sm font-medium text-amber-100">
                      Are you sure you want to log{' '}
                      <strong>
                        {habit.displayName} = {selectedValue ? 'Yes' : 'No'}
                      </strong>{' '}
                      for <strong>{today}</strong>?
                    </p>
                    <p className="mt-0.5 text-xs text-amber-200/80">
                      Once confirmed, today&apos;s entry will be disabled and cannot be edited from the UI.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => {
                      setConfirming(false);
                      setSelectedValue(null);
                    }}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void handleConfirm()}
                    className="rounded-lg bg-emerald-500 px-4 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
                  >
                    {submitting ? 'Logging...' : 'Confirm & Lock Today'}
                  </button>
                </div>
              </div>
            )}

            {error && (
              <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {error}
              </p>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
