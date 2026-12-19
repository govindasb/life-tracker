import type { VoiceCommitPayloadDto } from '../types/voice.types';

export function validateTranscript(transcript: string): string | null {
  const trimmed = transcript.trim();
  if (!trimmed) {
    return 'Speak or type something before parsing.';
  }
  if (trimmed.length > 3000) {
    return 'Transcript must be 3000 characters or fewer.';
  }
  return null;
}

export function validateCommitPayload(payload: VoiceCommitPayloadDto): string | null {
  const totalCount =
    payload.habits.length +
    payload.foodLogs.length +
    payload.expenses.length +
    payload.diaryEntries.length;

  if (totalCount === 0) {
    return 'Add or keep at least one item before saving.';
  }

  for (const food of payload.foodLogs) {
    if (!food.foodName.trim()) return 'Every food item must have a name.';
    if (Number.isNaN(food.quantity) || food.quantity <= 0) {
      return `Food "${food.foodName}" needs a quantity greater than 0.`;
    }
  }

  for (const exp of payload.expenses) {
    if (!exp.merchant.trim()) return 'Every expense must have a merchant or description.';
    if (!exp.category.trim()) return `Expense "${exp.merchant}" needs a category.`;
    if (Number.isNaN(exp.amount) || exp.amount <= 0) {
      return `Expense "${exp.merchant}" needs an amount greater than 0.`;
    }
  }

  for (const diary of payload.diaryEntries) {
    if (!(diary.content?.trim()) && diary.moodScore === null) {
      return 'Each diary entry needs a note or a mood score.';
    }
  }

  return null;
}
