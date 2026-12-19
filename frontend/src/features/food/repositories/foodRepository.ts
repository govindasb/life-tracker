import { httpClient } from '../../../shared/api/httpClient';
import type {
  EstimateCaloriesRequestDto,
  EstimateCaloriesResponseDto,
  FoodDayDashboardResponseDto,
  FoodLogMutationResponseDto,
  SaveFoodLogRequestDto,
} from '../types/food.types';

export const foodRepository = {
  getDayDashboard(date?: string): Promise<FoodDayDashboardResponseDto> {
    const query = date ? `?date=${encodeURIComponent(date)}` : '';
    return httpClient.get<FoodDayDashboardResponseDto>(`/api/food/day${query}`);
  },

  createLog(payload: SaveFoodLogRequestDto): Promise<FoodLogMutationResponseDto> {
    return httpClient.post<FoodLogMutationResponseDto>('/api/food/logs', payload);
  },

  updateLog(id: number, payload: SaveFoodLogRequestDto): Promise<FoodLogMutationResponseDto> {
    return httpClient.put<FoodLogMutationResponseDto>(`/api/food/logs/${id}`, payload);
  },

  deleteLog(id: number): Promise<void> {
    return httpClient.delete<void>(`/api/food/logs/${id}`);
  },

  updateDailyTarget(dailyCalorieTarget: number): Promise<{ dailyCalorieTarget: number }> {
    return httpClient.put<{ dailyCalorieTarget: number }>('/api/food/settings', {
      dailyCalorieTarget,
    });
  },

  estimateCalories(payload: EstimateCaloriesRequestDto): Promise<EstimateCaloriesResponseDto> {
    return httpClient.post<EstimateCaloriesResponseDto>('/api/food/estimate-calories', payload);
  },
};
