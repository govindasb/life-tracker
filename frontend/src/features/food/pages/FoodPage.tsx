import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, X } from 'lucide-react';
import { CalorieTargetCard } from '../components/CalorieTargetCard';
import { FoodDayHeader } from '../components/FoodDayHeader';
import { FoodLogFormModal } from '../components/FoodLogFormModal';
import { FoodTimelineList } from '../components/FoodTimelineList';
import { NutritionInsightsStrip } from '../components/NutritionInsightsStrip';
import { foodService } from '../services/foodService';
import { getTodayIsoDate } from '../shared/foodFormatters';
import type {
  FoodDayDashboardResponseDto,
  FoodFormValues,
  FoodLogDto,
} from '../types/food.types';

export function FoodPage() {
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayIsoDate());
  const [dashboard, setDashboard] = useState<FoodDayDashboardResponseDto | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [editingEntry, setEditingEntry] = useState<FoodLogDto | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  const fetchDashboard = useCallback(async (date: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await foodService.loadDayDashboard(date);
      setDashboard(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load food log.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchDashboard(selectedDate);
  }, [selectedDate, fetchDashboard]);

  const handleOpenAdd = () => {
    setEditingEntry(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (entry: FoodLogDto) => {
    setEditingEntry(entry);
    setModalOpen(true);
  };

  const handleSubmitEntry = async (values: FoodFormValues, editingId: number | null) => {
    const result =
      editingId !== null
        ? await foodService.updateEntry(editingId, values)
        : await foodService.createEntry(values);

    if (result.autoFlaggedHabits.length > 0) {
      setSyncNotice(
        `Auto-logged today's habit(s): ${result.autoFlaggedHabits.join(', ')}`,
      );
    }

    if (values.consumedDate !== selectedDate) {
      setSelectedDate(values.consumedDate);
    } else {
      await fetchDashboard(selectedDate);
    }
  };

  const handleDeleteEntry = async (entry: FoodLogDto) => {
    setDeletingId(entry.id);
    setError(null);
    try {
      await foodService.deleteEntry(entry.id);
      await fetchDashboard(selectedDate);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete entry.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleSaveTarget = async (rawTarget: string) => {
    await foodService.saveDailyTarget(rawTarget);
    await fetchDashboard(selectedDate);
  };

  return (
    <div className="space-y-6">
      <FoodDayHeader
        selectedDate={selectedDate}
        dailyCalorieTarget={dashboard?.dailyCalorieTarget ?? 2000}
        onChangeDate={setSelectedDate}
        onSaveTarget={handleSaveTarget}
        onOpenAddModal={handleOpenAdd}
      />

      {syncNotice && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{syncNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setSyncNotice(null)}
            className="rounded-md p-1 text-emerald-300/80 transition hover:bg-emerald-500/20 hover:text-emerald-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading && !dashboard ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/50 py-16 text-sm text-slate-400">
          <Loader2 className="mr-2 h-4 w-4 animate-spin text-emerald-400" />
          Loading food log...
        </div>
      ) : dashboard ? (
        <>
          <CalorieTargetCard
            dailyCalorieTarget={dashboard.dailyCalorieTarget}
            summary={dashboard.dailySummary}
          />
          <NutritionInsightsStrip insights={dashboard.insights} />
          <FoodTimelineList
            entries={dashboard.entries}
            deletingId={deletingId}
            onEdit={handleOpenEdit}
            onDelete={(entry) => void handleDeleteEntry(entry)}
            onAddFirst={handleOpenAdd}
          />
        </>
      ) : null}

      {modalOpen && (
        <FoodLogFormModal
          selectedDate={selectedDate}
          editingEntry={editingEntry}
          aiEstimationAvailable={dashboard?.aiEstimationAvailable ?? false}
          onClose={() => setModalOpen(false)}
          onSubmit={handleSubmitEntry}
          onEstimateCalories={(req) => foodService.estimateCalories(req)}
        />
      )}
    </div>
  );
}
