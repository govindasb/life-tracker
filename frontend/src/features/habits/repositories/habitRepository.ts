import { httpClient } from '../../../shared/api/httpClient';
import type {
  CreateHabitInput,
  HabitHeatmapDto,
  HabitSummaryDto,
  LogTodayInput,
} from '../types/habit.types';

export const habitRepository = {
  listHabits(): Promise<HabitSummaryDto[]> {
    return httpClient.get<HabitSummaryDto[]>('/api/habits');
  },

  createHabit(input: CreateHabitInput): Promise<HabitSummaryDto> {
    return httpClient.post<HabitSummaryDto>('/api/habits', input);
  },

  getHeatmap(habitKey: string, year?: number): Promise<HabitHeatmapDto> {
    const query = year !== undefined ? `?year=${year}` : '';
    return httpClient.get<HabitHeatmapDto>(`/api/habits/${encodeURIComponent(habitKey)}/heatmap${query}`);
  },

  logToday(habitKey: string, input: LogTodayInput): Promise<HabitHeatmapDto> {
    return httpClient.post<HabitHeatmapDto>(
      `/api/habits/${encodeURIComponent(habitKey)}/logs/today`,
      input,
    );
  },
};
