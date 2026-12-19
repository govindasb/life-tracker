import { foodRepository } from '../repositories/foodRepository';
import type {
  EstimateCaloriesRequestDto,
  EstimateCaloriesResponseDto,
  FoodDayDashboardResponseDto,
  FoodFormValues,
  FoodLogMutationResponseDto,
} from '../types/food.types';
import {
  toSaveFoodLogPayload,
  validateDailyCalorieTarget,
  validateFoodForm,
} from '../validators/foodValidator';

export const foodService = {
  async loadDayDashboard(date?: string): Promise<FoodDayDashboardResponseDto> {
    return foodRepository.getDayDashboard(date);
  },

  async createEntry(values: FoodFormValues): Promise<FoodLogMutationResponseDto> {
    const validation = validateFoodForm(values);
    if (!validation.valid) {
      const firstError = Object.values(validation.errors)[0] ?? 'Invalid food entry.';
      throw new Error(firstError);
    }
    return foodRepository.createLog(toSaveFoodLogPayload(values));
  },

  async updateEntry(id: number, values: FoodFormValues): Promise<FoodLogMutationResponseDto> {
    const validation = validateFoodForm(values);
    if (!validation.valid) {
      const firstError = Object.values(validation.errors)[0] ?? 'Invalid food entry.';
      throw new Error(firstError);
    }
    return foodRepository.updateLog(id, toSaveFoodLogPayload(values));
  },

  async deleteEntry(id: number): Promise<void> {
    return foodRepository.deleteLog(id);
  },

  async saveDailyTarget(rawValue: string): Promise<number> {
    const error = validateDailyCalorieTarget(rawValue);
    if (error) {
      throw new Error(error);
    }
    const response = await foodRepository.updateDailyTarget(Number.parseInt(rawValue, 10));
    return response.dailyCalorieTarget;
  },

  async estimateCalories(request: EstimateCaloriesRequestDto): Promise<EstimateCaloriesResponseDto> {
    return foodRepository.estimateCalories(request);
  },
};
