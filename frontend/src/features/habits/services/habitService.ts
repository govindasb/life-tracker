import { habitRepository } from '../repositories/habitRepository';
import {
  HabitHeatmapModel,
  HabitSummaryModel,
  type CreateHabitInput,
  type LogTodayInput,
} from '../types/habit.types';
import { habitValidator } from '../validators/habitValidator';

export const habitService = {
  async listHabits(): Promise<HabitSummaryModel[]> {
    const dtos = await habitRepository.listHabits();
    return dtos.map((dto) => new HabitSummaryModel(dto));
  },

  async createHabit(input: CreateHabitInput): Promise<HabitSummaryModel> {
    const validation = habitValidator.validateCreate(input);
    if (!validation.valid) {
      throw new Error(validation.error);
    }
    const dto = await habitRepository.createHabit({
      displayName: input.displayName.trim(),
      polarity: input.polarity,
      habitKey: input.habitKey?.trim() || undefined,
    });
    return new HabitSummaryModel(dto);
  },

  async getHeatmap(habitKey: string, year?: number): Promise<HabitHeatmapModel> {
    const dto = await habitRepository.getHeatmap(habitKey, year);
    return new HabitHeatmapModel(dto);
  },

  async logToday(habitKey: string, input: LogTodayInput): Promise<HabitHeatmapModel> {
    const validation = habitValidator.validateTodayLog(input);
    if (!validation.valid) {
      throw new Error(validation.error);
    }
    const dto = await habitRepository.logToday(habitKey, input);
    return new HabitHeatmapModel(dto);
  },
};
