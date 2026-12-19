import { Clock, Pencil, Sparkles, Store, Trash2, Utensils } from 'lucide-react';
import { Card } from '../../../shared/components/Card';
import {
  formatQuantity,
  formatTimeDisplay,
  getCategoryMeta,
} from '../shared/foodFormatters';
import type { FoodLogDto } from '../types/food.types';

interface FoodTimelineListProps {
  entries: FoodLogDto[];
  deletingId: number | null;
  onEdit: (entry: FoodLogDto) => void;
  onDelete: (entry: FoodLogDto) => void;
  onAddFirst: () => void;
}

export function FoodTimelineList({
  entries,
  deletingId,
  onEdit,
  onDelete,
  onAddFirst,
}: FoodTimelineListProps) {
  return (
    <Card className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold tracking-wider text-slate-200 uppercase">
            Daily Timeline
          </h3>
          <p className="text-xs text-slate-400">
            Chronological log of everything eaten or drunk on this day
          </p>
        </div>
        <span className="text-xs text-slate-400">
          {entries.length} {entries.length === 1 ? 'item' : 'items'}
        </span>
      </div>

      {entries.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-slate-950/40 px-6 py-10 text-center">
          <Utensils className="h-8 w-8 text-slate-600" />
          <p className="mt-3 text-sm font-medium text-slate-300">No food or drinks logged yet</p>
          <p className="mt-1 max-w-sm text-xs text-slate-500">
            Log meals, snacks, sweets, alcohol, or anything else with flexible quantities and optional AI calorie estimates.
          </p>
          <button
            type="button"
            onClick={onAddFirst}
            className="mt-4 rounded-xl bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30 transition hover:bg-emerald-500/25"
          >
            + Log your first entry
          </button>
        </div>
      ) : (
        <div className="divide-y divide-slate-800/80">
          {entries.map((entry) => {
            const categoryMeta = getCategoryMeta(entry.category);
            return (
              <div
                key={entry.id}
                className="flex flex-col gap-3 py-3.5 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex min-w-[78px] items-center gap-1 rounded-lg bg-slate-950/70 px-2 py-1 text-xs font-medium text-slate-300 ring-1 ring-slate-800">
                    <Clock className="h-3 w-3 text-slate-500" />
                    <span>{formatTimeDisplay(entry.consumedTime)}</span>
                  </div>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-white">{entry.foodName}</span>
                      <span className="rounded-md bg-slate-800/90 px-2 py-0.5 text-xs text-slate-300">
                        {formatQuantity(entry.quantity, entry.unit)}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${categoryMeta.badgeClass}`}
                      >
                        {categoryMeta.label}
                      </span>
                      {entry.ateOut && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-orange-500/30 bg-orange-500/10 px-2 py-0.5 text-[11px] font-medium text-orange-300">
                          <Store className="h-2.5 w-2.5" />
                          Ate Out
                        </span>
                      )}
                    </div>
                    {entry.notes && (
                      <p className="text-xs text-slate-400">{entry.notes}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <div className="text-right">
                    {entry.estimatedCalories !== null ? (
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-semibold text-white">
                          {entry.estimatedCalories.toLocaleString()} kcal
                        </span>
                        {entry.calorieSource === 'AI_ESTIMATE' && (
                          <span
                            className="inline-flex items-center gap-0.5 rounded-full border border-violet-500/30 bg-violet-500/10 px-1.5 py-0.5 text-[10px] font-medium text-violet-300"
                            title="Estimated by Gemini Flash"
                          >
                            <Sparkles className="h-2.5 w-2.5" />
                            AI
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-slate-500">No kcal</span>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEdit(entry)}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
                      title="Edit entry"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={deletingId === entry.id}
                      onClick={() => onDelete(entry)}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-300 disabled:opacity-50"
                      title="Delete entry"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
