import type { DiaryEntryType } from '../types/diary.types';

export const DIARY_ENTRY_TYPES: Array<{
  value: DiaryEntryType;
  label: string;
  badgeClass: string;
  placeholder: string;
}> = [
  {
    value: 'NOTE',
    label: 'Note',
    badgeClass: 'border-sky-500/30 bg-sky-500/10 text-sky-300',
    placeholder: 'Write a quick reflection, thought, or highlight...',
  },
  {
    value: 'WORKOUT',
    label: 'Workout',
    badgeClass: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
    placeholder: 'e.g., 45m push workout + 20m incline walk...',
  },
  {
    value: 'WORK',
    label: 'Work',
    badgeClass: 'border-violet-500/30 bg-violet-500/10 text-violet-300',
    placeholder: 'Key tasks shipped, meetings, study notes...',
  },
  {
    value: 'MOOD',
    label: 'Mood',
    badgeClass: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
    placeholder: 'How are you feeling right now? (optional note)',
  },
];

export const MOOD_OPTIONS: Array<{
  score: number;
  label: string;
  shortLabel: string;
  badgeClass: string;
}> = [
  { score: 1, label: '1 — Rough', shortLabel: '1/5', badgeClass: 'border-rose-500/40 bg-rose-500/15 text-rose-300' },
  { score: 2, label: '2 — Low', shortLabel: '2/5', badgeClass: 'border-orange-500/40 bg-orange-500/15 text-orange-300' },
  { score: 3, label: '3 — Okay', shortLabel: '3/5', badgeClass: 'border-amber-500/40 bg-amber-500/15 text-amber-300' },
  { score: 4, label: '4 — Good', shortLabel: '4/5', badgeClass: 'border-sky-500/40 bg-sky-500/15 text-sky-300' },
  { score: 5, label: '5 — Great', shortLabel: '5/5', badgeClass: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300' },
];

export const WEEKDAY_HEADERS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function getEntryTypeMeta(type: DiaryEntryType) {
  return DIARY_ENTRY_TYPES.find((t) => t.value === type) ?? DIARY_ENTRY_TYPES[0];
}

export function getMoodMeta(score: number | null) {
  if (score === null) return null;
  return MOOD_OPTIONS.find((m) => m.score === score) ?? null;
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentTimeHHmm(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

export function getCurrentMonthStr(): string {
  return getTodayIsoDate().slice(0, 7);
}

export function shiftMonthStr(monthStr: string, delta: number): string {
  const [y, m] = monthStr.split('-').map(Number);
  const dt = new Date(y, (m ?? 1) - 1 + delta, 1);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
}

export function formatMonthHeading(monthStr: string): string {
  const [y, m] = monthStr.split('-').map(Number);
  const dt = new Date(y, (m ?? 1) - 1, 1);
  return dt.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function formatDayHeading(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, (m ?? 1) - 1, d ?? 1);
  return dt.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getFirstWeekdayOffset(monthStr: string): number {
  const [y, m] = monthStr.split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, 1).getDay();
}

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatClockTime(timeStr: string | null): string {
  if (!timeStr) return '—';
  const [hRaw, mRaw] = timeStr.split(':');
  const hour = Number(hRaw);
  const minute = Number(mRaw);
  if (Number.isNaN(hour) || Number.isNaN(minute)) return timeStr;
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}:${String(minute).padStart(2, '0')} ${suffix}`;
}
