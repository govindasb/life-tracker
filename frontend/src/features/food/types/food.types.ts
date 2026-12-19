export type FoodUnit =
  | 'PLATE'
  | 'BOWL'
  | 'CUP'
  | 'PIECE'
  | 'SERVING'
  | 'GRAMS'
  | 'ML'
  | 'DRINK'
  | 'KCAL';

export type FoodCategory = 'MEAL' | 'SNACK' | 'SWEET' | 'BEVERAGE' | 'ALCOHOL' | 'OTHER';

export type CalorieSource = 'MANUAL' | 'AI_ESTIMATE' | 'NONE';

export type FoodLogSource = 'MANUAL' | 'VOICE';

export interface FoodLogDto {
  id: number;
  consumedDate: string;
  consumedTime: string;
  foodName: string;
  quantity: number;
  unit: FoodUnit;
  estimatedCalories: number | null;
  calorieSource: CalorieSource;
  category: FoodCategory;
  ateOut: boolean;
  notes: string | null;
  source: FoodLogSource;
}

export interface DailySummaryDto {
  totalCalories: number;
  remainingCalories: number;
  targetUtilizationPct: number;
  entryCount: number;
  firstMealTime: string | null;
  lastMealTime: string | null;
  eatingWindowMinutes: number | null;
  sweetCount: number;
  ateOutCount: number;
  alcoholDrinksToday: number;
  alcoholCaloriesToday: number;
}

export interface NutritionInsightsDto {
  rolling7DayAvgCalories: number;
  rolling7DayAvgEntriesPerDay: number;
  weeklyAlcoholEntries: number;
  weeklyAlcoholDrinks: number;
  weeklyAlcoholCalories: number;
  monthlyAlcoholEntries: number;
  monthlyAlcoholDrinks: number;
  monthlyAlcoholCalories: number;
}

export interface FoodDayDashboardResponseDto {
  date: string;
  dailyCalorieTarget: number;
  aiEstimationAvailable: boolean;
  dailySummary: DailySummaryDto;
  insights: NutritionInsightsDto;
  entries: FoodLogDto[];
}

export interface SaveFoodLogRequestDto {
  consumedDate: string;
  consumedTime: string;
  foodName: string;
  quantity: number;
  unit: FoodUnit;
  estimatedCalories: number | null;
  calorieSource: CalorieSource | null;
  category: FoodCategory;
  ateOut: boolean;
  notes: string | null;
  autoEstimateCalories: boolean;
}

export interface FoodLogMutationResponseDto {
  entry: FoodLogDto;
  autoFlaggedHabits: string[];
}

export interface EstimateCaloriesRequestDto {
  foodName: string;
  quantity: number;
  unit: FoodUnit;
  category: FoodCategory;
}

export interface EstimateCaloriesResponseDto {
  available: boolean;
  estimatedCalories: number | null;
  reasoning: string | null;
  message: string | null;
}

export interface FoodFormValues {
  consumedDate: string;
  consumedTime: string;
  foodName: string;
  quantity: string;
  unit: FoodUnit;
  estimatedCalories: string;
  calorieSource: CalorieSource;
  category: FoodCategory;
  ateOut: boolean;
  notes: string;
}
