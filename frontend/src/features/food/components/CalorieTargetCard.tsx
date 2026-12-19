import { Clock, Flame, Utensils, Wine } from 'lucide-react';
import { Card } from '../../../shared/components/Card';
import { StatusBadge } from '../../../shared/components/StatusBadge';
import { formatDurationMinutes, formatTimeDisplay } from '../shared/foodFormatters';
import type { DailySummaryDto } from '../types/food.types';

interface CalorieTargetCardProps {
  dailyCalorieTarget: number;
  summary: DailySummaryDto;
}

export function CalorieTargetCard({ dailyCalorieTarget, summary }: CalorieTargetCardProps) {
  const pct = summary.targetUtilizationPct;
  const clampedPct = Math.min(100, Math.max(0, pct));

  const barTone =
    pct > 100
      ? 'bg-rose-500'
      : pct >= 85
        ? 'bg-amber-400'
        : 'bg-emerald-500';

  const statusTone = pct > 100 ? 'error' : pct >= 85 ? 'warning' : 'success';
  const statusLabel =
    summary.remainingCalories >= 0
      ? `${summary.remainingCalories.toLocaleString()} kcal left`
      : `${Math.abs(summary.remainingCalories).toLocaleString()} kcal over`;

  const windowText =
    summary.firstMealTime && summary.lastMealTime
      ? summary.entryCount >= 2
        ? `${formatTimeDisplay(summary.firstMealTime)} – ${formatTimeDisplay(summary.lastMealTime)} (${formatDurationMinutes(summary.eatingWindowMinutes)})`
        : `${formatTimeDisplay(summary.firstMealTime)} (1 entry)`
      : 'No entries logged yet';

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium tracking-wider text-slate-400 uppercase">
            Daily Calorie Intake
          </p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-white">
              {summary.totalCalories.toLocaleString()}
            </span>
            <span className="text-sm text-slate-400">
              / {dailyCalorieTarget.toLocaleString()} kcal ({pct}%)
            </span>
          </div>
        </div>

        <StatusBadge label={statusLabel} tone={statusTone} />
      </div>

      <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barTone}`}
          style={{ width: `${clampedPct}%` }}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-3 text-xs text-slate-300">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <Utensils className="h-3.5 w-3.5 text-emerald-400" />
            <span>
              <strong className="text-white">{summary.entryCount}</strong>{' '}
              {summary.entryCount === 1 ? 'entry' : 'entries'}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-sky-400" />
            <span>Window: {windowText}</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {summary.sweetCount > 0 && (
            <span className="rounded-full border border-pink-500/30 bg-pink-500/10 px-2.5 py-0.5 text-pink-300">
              Sweets: {summary.sweetCount}
            </span>
          )}
          {summary.ateOutCount > 0 && (
            <span className="rounded-full border border-orange-500/30 bg-orange-500/10 px-2.5 py-0.5 text-orange-300">
              Ate Out: {summary.ateOutCount}
            </span>
          )}
          {summary.alcoholDrinksToday > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-amber-300">
              <Wine className="h-3 w-3" />
              {summary.alcoholDrinksToday} drink(s) • {summary.alcoholCaloriesToday} kcal
            </span>
          )}
          {summary.sweetCount === 0 && summary.ateOutCount === 0 && summary.alcoholDrinksToday === 0 && (
            <span className="inline-flex items-center gap-1 text-slate-400">
              <Flame className="h-3.5 w-3.5 text-emerald-400" />
              Clean day so far
            </span>
          )}
        </div>
      </div>
    </Card>
  );
}
