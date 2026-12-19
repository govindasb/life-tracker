import type { FoodCategory, FoodUnit } from '../types/food.types';

export const FOOD_UNIT_OPTIONS: Array<{ value: FoodUnit; label: string; shortLabel: string }> = [
  { value: 'PLATE', label: 'Plate(s)', shortLabel: 'plate' },
  { value: 'BOWL', label: 'Bowl(s)', shortLabel: 'bowl' },
  { value: 'CUP', label: 'Cup(s)', shortLabel: 'cup' },
  { value: 'PIECE', label: 'Piece(s)', shortLabel: 'pc' },
  { value: 'SERVING', label: 'Serving(s)', shortLabel: 'serving' },
  { value: 'GRAMS', label: 'Grams (g)', shortLabel: 'g' },
  { value: 'ML', label: 'Milliliters (ml)', shortLabel: 'ml' },
  { value: 'DRINK', label: 'Drink(s)', shortLabel: 'drink' },
  { value: 'KCAL', label: 'Direct kcal', shortLabel: 'kcal' },
];

export const FOOD_CATEGORY_OPTIONS: Array<{
  value: FoodCategory;
  label: string;
  badgeClass: string;
}> = [
  { value: 'MEAL', label: 'Meal', badgeClass: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' },
  { value: 'SNACK', label: 'Snack', badgeClass: 'border-sky-500/30 bg-sky-500/10 text-sky-300' },
  { value: 'SWEET', label: 'Sweet', badgeClass: 'border-pink-500/30 bg-pink-500/10 text-pink-300' },
  { value: 'BEVERAGE', label: 'Beverage', badgeClass: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300' },
  { value: 'ALCOHOL', label: 'Alcohol', badgeClass: 'border-amber-500/30 bg-amber-500/10 text-amber-300' },
  { value: 'OTHER', label: 'Other', badgeClass: 'border-slate-600 bg-slate-800/80 text-slate-300' },
];

export function getUnitShortLabel(unit: FoodUnit): string {
  return FOOD_UNIT_OPTIONS.find((opt) => opt.value === unit)?.shortLabel ?? unit.toLowerCase();
}

export function getCategoryMeta(category: FoodCategory) {
  return (
    FOOD_CATEGORY_OPTIONS.find((opt) => opt.value === category) ??
    FOOD_CATEGORY_OPTIONS[FOOD_CATEGORY_OPTIONS.length - 1]
  );
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getCurrentTimeHHmm(): string {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function shiftIsoDate(isoDate: string, deltaDays: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, (m ?? 1) - 1, (d ?? 1) + deltaDays);
  const year = dt.getFullYear();
  const month = String(dt.getMonth() + 1).padStart(2, '0');
  const day = String(dt.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatIsoDateFriendly(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, (m ?? 1) - 1, d ?? 1);
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatTimeDisplay(timeStr: string | null): string {
  if (!timeStr) return '—';
  const [hRaw, mRaw] = timeStr.split(':');
  const hour = Number(hRaw);
  const minute = Number(mRaw);
  if (Number.isNaN(hour) || Number.isNaN(minute)) return timeStr;
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${String(minute).padStart(2, '0')} ${suffix}`;
}

export function formatDurationMinutes(minutes: number | null): string {
  if (minutes === null || minutes < 0) return '—';
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export function formatQuantity(quantity: number, unit: FoodUnit): string {
  const formattedQty = Number.isInteger(quantity)
    ? String(quantity)
    : Number(quantity.toFixed(2)).toString();
  return `${formattedQty} ${getUnitShortLabel(unit)}`;
}
