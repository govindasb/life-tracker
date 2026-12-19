import { Award, CheckSquare, Flame, Percent } from 'lucide-react';
import { Card } from '../../../shared/components/Card';
import type { HabitStatsDto } from '../types/habit.types';

interface HabitStatsStripProps {
  stats: HabitStatsDto;
  year: number;
}

export function HabitStatsStrip({ stats, year }: HabitStatsStripProps) {
  const items = [
    {
      label: 'Current Streak',
      value: `${stats.currentStreak}d`,
      sub: `Consecutive wins (${year})`,
      icon: Flame,
      color: 'text-emerald-400',
    },
    {
      label: 'Best Streak',
      value: `${stats.bestStreak}d`,
      sub: `Longest run in ${year}`,
      icon: Award,
      color: 'text-amber-400',
    },
    {
      label: 'Yearly Win Rate',
      value: `${stats.winRatePct}%`,
      sub: `${stats.winDays} on-track of ${stats.loggedDays} logged`,
      icon: Percent,
      color: 'text-sky-400',
    },
    {
      label: 'Logged Days',
      value: `${stats.loggedDays}`,
      sub: `Total check-ins in ${year}`,
      icon: CheckSquare,
      color: 'text-violet-400',
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map(({ label, value, sub, icon: Icon, color }) => (
        <Card key={label} className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">{label}</span>
            <Icon className={`h-4 w-4 ${color}`} />
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-white">{value}</p>
          <p className="mt-0.5 text-xs text-slate-500">{sub}</p>
        </Card>
      ))}
    </div>
  );
}
