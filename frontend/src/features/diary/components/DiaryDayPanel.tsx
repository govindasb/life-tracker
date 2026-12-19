import { useEffect, useState } from 'react';
import {
  BookOpen,
  CalendarClock,
  Clock,
  ExternalLink,
  Flame,
  Loader2,
  MapPin,
  Pencil,
  Trash2,
  Utensils,
  Wallet,
} from 'lucide-react';
import { Card } from '../../../shared/components/Card';
import {
  formatClockTime,
  formatDayHeading,
  formatUsd,
  getEntryTypeMeta,
  getMoodMeta,
} from '../shared/diaryFormatters';
import type {
  DiaryDayDetailResponseDto,
  DiaryEntryDto,
  DiaryEntryFormValues,
} from '../types/diary.types';
import { DiaryEntryEditor } from './DiaryEntryEditor';

interface DiaryDayPanelProps {
  selectedDate: string;
  detail: DiaryDayDetailResponseDto | null;
  loading: boolean;
  deletingEntryId: number | null;
  onSaveEntry: (values: DiaryEntryFormValues, editingId: number | null) => Promise<void>;
  onDeleteEntry: (id: number) => void;
}

export function DiaryDayPanel({
  selectedDate,
  detail,
  loading,
  deletingEntryId,
  onSaveEntry,
  onDeleteEntry,
}: DiaryDayPanelProps) {
  const [editingEntry, setEditingEntry] = useState<DiaryEntryDto | null>(null);

  useEffect(() => {
    setEditingEntry(null);
  }, [selectedDate]);

  const handleSubmit = async (values: DiaryEntryFormValues, editingId: number | null) => {
    await onSaveEntry(values, editingId);
    setEditingEntry(null);
  };

  return (
    <Card className="space-y-5">
      <div className="border-b border-slate-800 pb-3">
        <p className="text-[11px] font-semibold tracking-wider text-sky-400 uppercase">
          Daily Drawer
        </p>
        <h3 className="mt-0.5 text-base font-bold text-white">
          {formatDayHeading(selectedDate)}
        </h3>
      </div>

      {loading && !detail ? (
        <div className="flex items-center justify-center py-12 text-xs text-slate-400">
          <Loader2 className="mr-2 h-4 w-4 animate-spin text-sky-400" />
          Loading day summary...
        </div>
      ) : detail ? (
        <div className="space-y-5">
          {/* Section 1: Multiple Timestamped Journal Entries */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-300 uppercase">
                <BookOpen className="h-3.5 w-3.5 text-sky-400" />
                Journal Entries
              </div>
              <span className="text-[11px] text-slate-500">
                {detail.entries.length} {detail.entries.length === 1 ? 'entry' : 'entries'}
              </span>
            </div>

            <DiaryEntryEditor
              selectedDate={selectedDate}
              editingEntry={editingEntry}
              onCancelEdit={() => setEditingEntry(null)}
              onSubmit={handleSubmit}
            />

            {detail.entries.length === 0 ? (
              <p className="text-xs text-slate-500">
                No journal entries yet — add notes, workout summaries, work updates, or mood check-ins throughout the day.
              </p>
            ) : (
              <div className="space-y-2">
                {detail.entries.map((entry) => {
                  const typeMeta = getEntryTypeMeta(entry.entryType);
                  const moodMeta = getMoodMeta(entry.moodScore);
                  const isEditing = editingEntry?.id === entry.id;

                  return (
                    <div
                      key={entry.id}
                      className={`rounded-xl border px-3 py-2.5 text-xs transition ${
                        isEditing
                          ? 'border-sky-500/50 bg-sky-500/10'
                          : 'border-slate-800 bg-slate-950/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                            <Clock className="h-3 w-3 text-slate-500" />
                            {formatClockTime(entry.entryTime)}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.2 text-[10px] font-medium ${typeMeta.badgeClass}`}
                          >
                            {typeMeta.label}
                          </span>
                          {moodMeta && (
                            <span
                              className={`rounded-full border px-2 py-0.2 text-[10px] font-medium ${moodMeta.badgeClass}`}
                              title={moodMeta.label}
                            >
                              Mood {moodMeta.shortLabel}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => setEditingEntry(entry)}
                            className="rounded-md p-1 text-slate-400 transition hover:bg-slate-800 hover:text-white"
                            title="Edit entry"
                          >
                            <Pencil className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            disabled={deletingEntryId === entry.id}
                            onClick={() => onDeleteEntry(entry.id)}
                            className="rounded-md p-1 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-300 disabled:opacity-50"
                            title="Delete entry"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>

                      {entry.content && (
                        <p className="mt-1.5 whitespace-pre-wrap leading-relaxed text-slate-200">
                          {entry.content}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Section 2: Google Calendar Events */}
          <section className="space-y-2 border-t border-slate-800/80 pt-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-300 uppercase">
                <CalendarClock className="h-3.5 w-3.5 text-violet-400" />
                Calendar Events
              </div>
              <span className="text-[11px] text-slate-500">
                {detail.calendarEvents.length} event(s)
              </span>
            </div>

            {!detail.googleCalendarStatus.connected ? (
              <p className="rounded-xl border border-dashed border-slate-800 bg-slate-950/40 px-3 py-2.5 text-xs text-slate-500">
                {detail.googleCalendarStatus.configured
                  ? 'Connect Google Calendar above to view read-only events here.'
                  : 'Google Calendar is optional — add OAuth credentials in .env to sync events.'}
              </p>
            ) : detail.calendarEvents.length === 0 ? (
              <p className="text-xs text-slate-500">No Google Calendar events on this day.</p>
            ) : (
              <div className="space-y-1.5">
                {detail.calendarEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex items-start justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-white">{ev.title}</p>
                      <p className="text-[11px] text-slate-400">
                        {ev.allDay
                          ? 'All day'
                          : `${formatClockTime(ev.startTime)} – ${formatClockTime(ev.endTime)}`}
                      </p>
                      {ev.location && (
                        <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-slate-500">
                          <MapPin className="h-2.5 w-2.5" />
                          {ev.location}
                        </p>
                      )}
                    </div>
                    {ev.htmlLink && (
                      <a
                        href={ev.htmlLink}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-sky-300"
                        title="Open in Google Calendar"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Section 3: Habits Logged */}
          <section className="space-y-2 border-t border-slate-800/80 pt-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-300 uppercase">
                <Flame className="h-3.5 w-3.5 text-emerald-400" />
                Habits
              </div>
              <span className="text-[11px] text-slate-500">
                {detail.habits.length} logged
              </span>
            </div>

            {detail.habits.length === 0 ? (
              <p className="text-xs text-slate-500">No habits logged on this day.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {detail.habits.map((h) => {
                  const isWin =
                    (h.polarity === 'POSITIVE' && h.completed) ||
                    (h.polarity === 'NEGATIVE' && !h.completed);
                  return (
                    <span
                      key={h.habitKey}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                        isWin
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                          : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                      }`}
                    >
                      <span>{h.name}:</span>
                      <strong>{h.completed ? 'Yes' : 'No'}</strong>
                    </span>
                  );
                })}
              </div>
            )}
          </section>

          {/* Section 4: Food & Calories */}
          <section className="space-y-2 border-t border-slate-800/80 pt-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-300 uppercase">
                <Utensils className="h-3.5 w-3.5 text-orange-400" />
                Food &amp; Drink
              </div>
              <span className="text-xs font-semibold text-orange-300">
                {detail.totalCalories.toLocaleString()} / {detail.dailyCalorieTarget.toLocaleString()} kcal
              </span>
            </div>

            {detail.foodLogs.length === 0 ? (
              <p className="text-xs text-slate-500">No food or drink logged on this day.</p>
            ) : (
              <div className="space-y-1.5">
                {detail.foodLogs.map((food) => (
                  <div
                    key={food.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-slate-950/50 px-3 py-1.5 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="text-[11px] text-slate-500">
                        {formatClockTime(food.consumedTime)}
                      </span>{' '}
                      <span className="font-medium text-slate-200">{food.foodName}</span>
                    </div>
                    <span className="shrink-0 text-slate-400">
                      {food.estimatedCalories !== null ? `${food.estimatedCalories} kcal` : '—'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Section 5: Daily Spend */}
          <section className="space-y-2 border-t border-slate-800/80 pt-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-300 uppercase">
                <Wallet className="h-3.5 w-3.5 text-amber-400" />
                Expenses
              </div>
              <span className="text-xs font-semibold text-amber-300">
                {formatUsd(detail.totalSpend)}
              </span>
            </div>

            {detail.transactions.length === 0 ? (
              <p className="text-xs text-slate-500">No expenses recorded on this day.</p>
            ) : (
              <div className="space-y-1.5">
                {detail.transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-slate-950/50 px-3 py-1.5 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-medium text-slate-200">{tx.merchant}</span>
                      <span className="ml-1.5 text-[11px] text-slate-500">({tx.category})</span>
                    </div>
                    <span className="shrink-0 font-semibold text-white">
                      {formatUsd(tx.amount)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      ) : null}
    </Card>
  );
}
