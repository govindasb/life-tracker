import type { DiaryEntryFormValues, SaveDiaryEntryRequestDto } from '../types/diary.types';

export interface DiaryValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateDiaryEntryForm(values: DiaryEntryFormValues): DiaryValidationResult {
  const errors: Record<string, string> = {};

  if (!values.logDate.trim()) {
    errors.logDate = 'Date is required.';
  }
  if (!values.entryTime.trim()) {
    errors.entryTime = 'Time is required.';
  }
  const trimmed = values.content.trim();
  if (!trimmed && values.moodScore === null) {
    errors.content = 'Write a note or select a mood score.';
  } else if (trimmed.length > 4000) {
    errors.content = 'Entry must be 4000 characters or fewer.';
  }

  if (
    values.moodScore !== null &&
    (!Number.isInteger(values.moodScore) || values.moodScore < 1 || values.moodScore > 5)
  ) {
    errors.moodScore = 'Mood score must be between 1 and 5.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function toSaveDiaryEntryPayload(values: DiaryEntryFormValues): SaveDiaryEntryRequestDto {
  return {
    logDate: values.logDate,
    entryTime: values.entryTime.length === 5 ? `${values.entryTime}:00` : values.entryTime,
    entryType: values.entryType,
    moodScore: values.moodScore,
    content: values.content.trim() || null,
  };
}
