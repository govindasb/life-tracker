import type { CreateHabitInput, LogTodayInput } from '../types/habit.types';

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export const habitValidator = {
  validateCreate(input: CreateHabitInput): ValidationResult {
    const trimmed = input.displayName.trim();
    if (!trimmed) {
      return { valid: false, error: 'Please enter a habit name.' };
    }
    if (trimmed.length > 100) {
      return { valid: false, error: 'Habit name must be 100 characters or fewer.' };
    }
    if (!/[a-zA-Z0-9]/.test(trimmed)) {
      return { valid: false, error: 'Habit name must include at least one letter or number.' };
    }
    if (input.polarity !== 'POSITIVE' && input.polarity !== 'NEGATIVE') {
      return { valid: false, error: 'Please select whether this is a positive or avoidance habit.' };
    }
    return { valid: true };
  },

  validateTodayLog(input: LogTodayInput): ValidationResult {
    if (!input.attested) {
      return { valid: false, error: 'Please confirm your attestation before locking today.' };
    }
    return { valid: true };
  },
};
