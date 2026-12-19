import type { DiaryEntryType } from '../../diary/types/diary.types';
import type { BudgetAlertDto } from '../../expenses/types/expense.types';
import type { FoodCategory, FoodUnit } from '../../food/types/food.types';
import type { HabitPolarity } from '../../habits/types/habit.types';

export interface VoiceHabitOptionDto {
  habitKey: string;
  displayName: string;
  polarity: HabitPolarity;
}

export interface VoiceStatusResponseDto {
  aiConfigured: boolean;
  model: string;
  habits: VoiceHabitOptionDto[];
  budgetCategories: string[];
  message: string;
}

export interface VoiceDraftHabit {
  habitKey: string;
  logDate: string;
  completed: boolean;
}

export interface VoiceDraftFood {
  consumedDate: string;
  consumedTime: string;
  foodName: string;
  quantity: number;
  unit: FoodUnit;
  estimatedCalories: number | null;
  category: FoodCategory;
  ateOut: boolean;
  notes: string | null;
}

export interface VoiceDraftExpense {
  txDate: string;
  amount: number;
  category: string;
  merchant: string;
  notes: string | null;
}

export interface VoiceDraftDiary {
  logDate: string;
  entryTime: string;
  entryType: DiaryEntryType;
  moodScore: number | null;
  content: string | null;
}

export interface VoiceParseResponseDto {
  available: boolean;
  summary: string | null;
  message: string | null;
  habits: VoiceDraftHabit[];
  foodLogs: VoiceDraftFood[];
  expenses: VoiceDraftExpense[];
  diaryEntries: VoiceDraftDiary[];
}

export interface VoiceCommitPayloadDto {
  habits: VoiceDraftHabit[];
  foodLogs: VoiceDraftFood[];
  expenses: VoiceDraftExpense[];
  diaryEntries: VoiceDraftDiary[];
}

export interface VoiceCommitResponseDto {
  habitsSaved: number;
  habitsSkipped: string[];
  foodLogsSaved: number;
  expensesSaved: number;
  diaryEntriesSaved: number;
  triggeredAlerts: BudgetAlertDto[];
}
