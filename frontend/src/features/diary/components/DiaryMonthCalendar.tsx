import { BookOpen, Flame, Utensils, Wallet } from 'lucide-react';
import { Card } from '../../../shared/components/Card';
import {
  formatUsd,
  getFirstWeekdayOffset,
  getMoodMeta,
  getTodayIsoDate,
  WEEKDAY_HEADERS,
} from '../shared/diaryFormatters';
import type { DiaryDayBadgeDto } from '../types/diary.types';

interface DiaryMonthCalendarProps {
  month: string;
  days: DiaryDayBadgeDto[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
}

export function DiaryMonthCalendar({
  month,
  days,
  selectedDate,
  onSelectDate,
}: DiaryMonthCalendarProps) {
  const offset = getFirstWeekdayOffset(month);
  const todayIso = getTodayIsoDate();
  const leadingBlanks = Array.from({ length: offset }, (_, i) => i);

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold tracking-wider text-slate-200 uppercase">
          Monthly Overview
        </h3>
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1">
            <BookOpen className="h-3 w-3 text-sky-400" /> Diary
          </span>
          <span className="inline-flex items-center gap-1">
            <Flame className="h-3 w-3 text-emerald-400" /> Habits
          </span>
          <span className="inline-flex items-center gap-1">
            <Utensils className="h-3 w-3 text-orange-400" /> Calories
          </span>
          <span className="inline-flex items-center gap-1">
            <Wallet className="h-3 w-3 text-amber-400" /> Spend
          </span>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
        {WEEKDAY_HEADERS.map((wd) => (
          <div key={wd} className="py-1">
            {wd}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {leadingBlanks.map((blank) => (
          <div
            key={`blank-${blank}`}
            className="min-h-[86px] rounded-xl border border-transparent bg-slate-950/20"
          />
        ))}

        {days.map((day) => {
          const dayNum = Number(day.date.slice(8, 10));
          const isSelected = day.date === selectedDate;
          const isToday = day.date === todayIso;
          const moodMeta = getMoodMeta(day.latestMoodScore);

          return (
            <button
              key={day.date}
              type="button"
              onClick={() => onSelectDate(day.date)}
              className={`flex min-h-[86px] flex-col justify-between rounded-xl border p-2 text-left transition ${
                isSelected
                  ? 'border-sky-400 bg-sky-500/15 ring-1 ring-sky-400/50'
                  : isToday
                    ? 'border-emerald-500/50 bg-emerald-500/5 hover:border-emerald-400'
                    : 'border-slate-800 bg-slate-950/50 hover:border-slate-700 hover:bg-slate-900/70'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span
                  className={`text-xs font-semibold ${
                    isSelected
                      ? 'text-sky-200'
                      : isToday
                        ? 'text-emerald-300'
                        : 'text-slate-200'
                  }`}
                >
                  {dayNum}
                </span>

                {moodMeta && (
                  <span
                    className={`rounded-full border px-1.5 py-0.2 text-[10px] font-medium ${moodMeta.badgeClass}`}
                    title={`Latest mood: ${moodMeta.label}`}
                  >
                    {moodMeta.shortLabel}
                  </span>
                )}
              </div>

              <div className="mt-1.5 space-y-0.5 text-[10px] leading-tight">
                {day.diaryEntryCount > 0 && (
                  <div className="flex items-center gap-1 text-sky-300">
                    <BookOpen className="h-2.5 w-2.5 shrink-0" />
                    <span className="truncate">
                      {day.diaryEntryCount} {day.diaryEntryCount === 1 ? 'note' : 'notes'}
                    </span>
                  </div>
                )}
                {day.habitsLoggedCount > 0 && (
                  <div className="flex items-center gap-1 text-emerald-300">
                    <Flame className="h-2.5 w-2.5 shrink-0" />
                    <span className="truncate">{day.habitsLoggedCount} habits</span>
                  </div>
                )}
                {day.foodCount > 0 && (
                  <div className="flex items-center gap-1 text-orange-300">
                    <Utensils className="h-2.5 w-2.5 shrink-0" />
                    <span className="truncate">
                      {day.totalCalories > 0 ? `${day.totalCalories} kcal` : `${day.foodCount} food`}
                    </span>
                  </div>
                )}
                {day.transactionCount > 0 && (
                  <div className="flex items-center gap-1 text-amber-300">
                    <Wallet className="h-2.5 w-2.5 shrink-0" />
                    <span className="truncate">{formatUsd(day.totalSpend)}</span>
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </Card>
  );
}
