import type { FoodFormValues, SaveFoodLogRequestDto } from '../types/food.types';

export interface FoodValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateFoodForm(values: FoodFormValues): FoodValidationResult {
  const errors: Record<string, string> = {};

  if (!values.consumedDate.trim()) {
    errors.consumedDate = 'Date is required.';
  }
  if (!values.consumedTime.trim()) {
    errors.consumedTime = 'Time is required.';
  }
  const trimmedName = values.foodName.trim();
  if (!trimmedName) {
    errors.foodName = 'Food or drink name is required.';
  } else if (trimmedName.length > 160) {
    errors.foodName = 'Name must be 160 characters or fewer.';
  }

  const parsedQty = Number(values.quantity);
  if (!values.quantity.trim() || Number.isNaN(parsedQty) || parsedQty <= 0) {
    errors.quantity = 'Enter a quantity greater than 0.';
  }

  if (values.estimatedCalories.trim() !== '') {
    const parsedKcal = Number(values.estimatedCalories);
    if (Number.isNaN(parsedKcal) || !Number.isInteger(parsedKcal) || parsedKcal < 0) {
      errors.estimatedCalories = 'Calories must be a non-negative whole number.';
    }
  }

  if (values.notes.trim().length > 1000) {
    errors.notes = 'Notes must be 1000 characters or fewer.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function toSaveFoodLogPayload(values: FoodFormValues): SaveFoodLogRequestDto {
  const caloriesRaw = values.estimatedCalories.trim();
  const parsedCalories = caloriesRaw === '' ? null : Number.parseInt(caloriesRaw, 10);

  return {
    consumedDate: values.consumedDate,
    consumedTime: values.consumedTime.length === 5 ? `${values.consumedTime}:00` : values.consumedTime,
    foodName: values.foodName.trim(),
    quantity: Number(values.quantity),
    unit: values.unit,
    estimatedCalories: parsedCalories,
    calorieSource: parsedCalories !== null ? values.calorieSource : null,
    category: values.category,
    ateOut: values.ateOut,
    notes: values.notes.trim() || null,
    autoEstimateCalories: false,
  };
}

export function validateDailyCalorieTarget(rawValue: string): string | null {
  const parsed = Number(rawValue);
  if (!rawValue.trim() || Number.isNaN(parsed) || !Number.isInteger(parsed)) {
    return 'Enter a whole number of calories.';
  }
  if (parsed < 500 || parsed > 10000) {
    return 'Daily target must be between 500 and 10,000 kcal.';
  }
  return null;
}
