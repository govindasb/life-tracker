import { useCallback, useEffect, useState } from 'react';
import { getCurrentYear } from '../../../shared/utils/date.utils';
import { Card } from '../../../shared/components/Card';
import { CreateHabitModal } from '../components/CreateHabitModal';
import { HabitStatsStrip } from '../components/HabitStatsStrip';
import { HabitToolbar } from '../components/HabitToolbar';
import { TodayCheckInCard } from '../components/TodayCheckInCard';
import { YearlyHeatmapGrid } from '../components/YearlyHeatmapGrid';
import { habitService } from '../services/habitService';
import type {
  CreateHabitInput,
  HabitHeatmapModel,
  HabitSummaryModel,
} from '../types/habit.types';

export function HabitsPage() {
  const [habits, setHabits] = useState<HabitSummaryModel[]>([]);
  const [selectedHabitKey, setSelectedHabitKey] = useState<string>('');
  const [selectedYear, setSelectedYear] = useState<number>(() => getCurrentYear());
  const [heatmap, setHeatmap] = useState<HabitHeatmapModel | null>(null);

  const [loadingList, setLoadingList] = useState(true);
  const [loadingHeatmap, setLoadingHeatmap] = useState(false);
  const [pageError, setPageError] = useState<string | null>(null);

  const [submittingLog, setSubmittingLog] = useState(false);
  const [logError, setLogError] = useState<string | null>(null);

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [creatingHabit, setCreatingHabit] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const loadHabits = useCallback(async (preferredKey?: string) => {
    setPageError(null);
    try {
      const list = await habitService.listHabits();
      setHabits(list);
      if (list.length > 0) {
        setSelectedHabitKey((current) => {
          if (preferredKey && list.some((h) => h.habitKey === preferredKey)) {
            return preferredKey;
          }
          if (current && list.some((h) => h.habitKey === current)) {
            return current;
          }
          return list[0].habitKey;
        });
      }
    } catch (error) {
      setPageError(error instanceof Error ? error.message : 'Failed to load habits');
    } finally {
      setLoadingList(false);
    }
  }, []);

  const loadHeatmap = useCallback(async (habitKey: string, year: number) => {
    if (!habitKey) return;
    setLoadingHeatmap(true);
    setPageError(null);
    setLogError(null);
    try {
      const data = await habitService.getHeatmap(habitKey, year);
      setHeatmap(data);
    } catch (error) {
      setPageError(error instanceof Error ? error.message : 'Failed to load habit heatmap');
    } finally {
      setLoadingHeatmap(false);
    }
  }, []);

  useEffect(() => {
    void loadHabits();
  }, [loadHabits]);

  useEffect(() => {
    if (selectedHabitKey) {
      void loadHeatmap(selectedHabitKey, selectedYear);
    }
  }, [selectedHabitKey, selectedYear, loadHeatmap]);

  const handleConfirmTodayLog = async (completed: boolean) => {
    if (!selectedHabitKey) return;
    setSubmittingLog(true);
    setLogError(null);
    try {
      const updatedHeatmap = await habitService.logToday(selectedHabitKey, {
        completed,
        attested: true,
      });
      setHeatmap(updatedHeatmap);
      setSelectedYear(updatedHeatmap.year);
      await loadHabits(selectedHabitKey);
    } catch (error) {
      setLogError(error instanceof Error ? error.message : 'Failed to save today log');
    } finally {
      setSubmittingLog(false);
    }
  };

  const handleCreateHabit = async (input: CreateHabitInput) => {
    setCreatingHabit(true);
    setCreateError(null);
    try {
      const created = await habitService.createHabit(input);
      setCreateModalOpen(false);
      setSelectedYear(getCurrentYear());
      await loadHabits(created.habitKey);
    } catch (error) {
      setCreateError(error instanceof Error ? error.message : 'Failed to create habit');
    } finally {
      setCreatingHabit(false);
    }
  };

  if (loadingList) {
    return (
      <Card>
        <p className="text-sm text-slate-400">Loading habits...</p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <HabitToolbar
        habits={habits}
        selectedHabitKey={selectedHabitKey}
        onSelectHabit={(key) => {
          setSelectedHabitKey(key);
          setSelectedYear(getCurrentYear());
        }}
        onOpenCreateModal={() => {
          setCreateError(null);
          setCreateModalOpen(true);
        }}
      />

      {pageError && (
        <Card className="border-rose-500/40 bg-rose-500/10">
          <p className="text-sm text-rose-300">{pageError}</p>
        </Card>
      )}

      {loadingHeatmap && !heatmap ? (
        <Card>
          <p className="text-sm text-slate-400">Loading yearly heatmap...</p>
        </Card>
      ) : heatmap ? (
        <>
          <TodayCheckInCard
            heatmap={heatmap}
            submitting={submittingLog}
            error={logError}
            onConfirmLog={handleConfirmTodayLog}
          />
          <HabitStatsStrip stats={heatmap.stats} year={heatmap.year} />
          <YearlyHeatmapGrid
            heatmap={heatmap}
            selectedYear={selectedYear}
            availableYears={heatmap.availableYears}
            onSelectYear={setSelectedYear}
          />
        </>
      ) : null}

      <CreateHabitModal
        isOpen={createModalOpen}
        submitting={creatingHabit}
        error={createError}
        onClose={() => setCreateModalOpen(false)}
        onCreate={handleCreateHabit}
      />
    </div>
  );
}
