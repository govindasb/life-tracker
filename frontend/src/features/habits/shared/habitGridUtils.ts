import type { HabitPolarity } from '../types/habit.types';

export interface HeatmapCell {
  dateStr: string | null; // null for padding cells outside Jan 1 - Dec 31
  dayOfWeek: number; // 0 = Sun .. 6 = Sat
  completed: boolean | null; // null = unlogged
  isToday: boolean;
  isFuture: boolean;
}

export interface MonthMarker {
  label: string;
  weekIndex: number;
}

export interface YearlyGridMatrix {
  weeks: HeatmapCell[][]; // columns of 7 days (Sun..Sat)
  monthMarkers: MonthMarker[];
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function toIsoDate(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

export function buildYearlyGrid(
  year: number,
  todayStr: string,
  logsByDate: Map<string, boolean>,
): YearlyGridMatrix {
  const jan1 = new Date(Date.UTC(year, 0, 1));
  const dec31 = new Date(Date.UTC(year, 11, 31));

  const weeks: HeatmapCell[][] = [];
  const monthMarkers: MonthMarker[] = [];
  const seenMonths = new Set<number>();

  let currentWeek: HeatmapCell[] = [];
  const startDow = jan1.getUTCDay();
  for (let pad = 0; pad < startDow; pad++) {
    currentWeek.push({
      dateStr: null,
      dayOfWeek: pad,
      completed: null,
      isToday: false,
      isFuture: false,
    });
  }

  for (
    const cursor = new Date(jan1.getTime());
    cursor <= dec31;
    cursor.setUTCDate(cursor.getUTCDate() + 1)
  ) {
    const monthIndex = cursor.getUTCMonth();
    const day = cursor.getUTCDate();
    const dow = cursor.getUTCDay();
    const dateStr = toIsoDate(year, monthIndex, day);

    if (!seenMonths.has(monthIndex)) {
      seenMonths.add(monthIndex);
      monthMarkers.push({
        label: MONTH_NAMES[monthIndex],
        weekIndex: weeks.length,
      });
    }

    const loggedValue = logsByDate.has(dateStr) ? (logsByDate.get(dateStr) ?? null) : null;
    currentWeek.push({
      dateStr,
      dayOfWeek: dow,
      completed: loggedValue,
      isToday: dateStr === todayStr,
      isFuture: dateStr > todayStr,
    });

    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }

  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) {
      currentWeek.push({
        dateStr: null,
        dayOfWeek: currentWeek.length,
        completed: null,
        isToday: false,
        isFuture: false,
      });
    }
    weeks.push(currentWeek);
  }

  return { weeks, monthMarkers };
}

export function getCellColorClass(cell: HeatmapCell, polarity: HabitPolarity): string {
  if (!cell.dateStr) {
    return 'bg-transparent';
  }
  if (cell.isFuture) {
    return 'bg-slate-900/50 border border-slate-800/40';
  }
  if (cell.completed === null) {
    return 'bg-slate-800/80 border border-slate-700/40';
  }

  const isWin = polarity === 'POSITIVE' ? cell.completed : !cell.completed;
  if (isWin) {
    return 'bg-emerald-500 border border-emerald-400/50 shadow-[0_0_6px_rgba(16,185,129,0.35)]';
  }
  return 'bg-rose-500/85 border border-rose-400/50';
}

export function formatCellTooltip(cell: HeatmapCell, habitName: string, polarity: HabitPolarity): string {
  if (!cell.dateStr) return '';
  if (cell.isFuture) return `${cell.dateStr} — Upcoming (locked)`;
  if (cell.completed === null) return `${cell.dateStr} — ${habitName}: Not logged`;

  const answer = cell.completed ? 'Yes' : 'No';
  const outcome = (polarity === 'POSITIVE' ? cell.completed : !cell.completed) ? 'On track' : 'Missed';
  return `${cell.dateStr} — ${habitName}: ${answer} (${outcome})`;
}
