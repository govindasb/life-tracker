import { diaryRepository } from '../repositories/diaryRepository';
import type {
  DiaryDayDetailResponseDto,
  DiaryEntryDto,
  DiaryEntryFormValues,
  DiaryMonthResponseDto,
} from '../types/diary.types';
import { toSaveDiaryEntryPayload, validateDiaryEntryForm } from '../validators/diaryValidator';

export const diaryService = {
  async loadMonthOverview(month?: string): Promise<DiaryMonthResponseDto> {
    return diaryRepository.getMonthOverview(month);
  },

  async loadDayDetail(date: string): Promise<DiaryDayDetailResponseDto> {
    return diaryRepository.getDayDetail(date);
  },

  async createEntry(values: DiaryEntryFormValues): Promise<DiaryEntryDto> {
    const validation = validateDiaryEntryForm(values);
    if (!validation.valid) {
      throw new Error(Object.values(validation.errors)[0] ?? 'Invalid diary entry.');
    }
    return diaryRepository.createEntry(toSaveDiaryEntryPayload(values));
  },

  async updateEntry(id: number, values: DiaryEntryFormValues): Promise<DiaryEntryDto> {
    const validation = validateDiaryEntryForm(values);
    if (!validation.valid) {
      throw new Error(Object.values(validation.errors)[0] ?? 'Invalid diary entry.');
    }
    return diaryRepository.updateEntry(id, toSaveDiaryEntryPayload(values));
  },

  async deleteEntry(id: number): Promise<void> {
    return diaryRepository.deleteEntry(id);
  },

  async disconnectGoogleCalendar(): Promise<void> {
    return diaryRepository.disconnectGoogleCalendar();
  },
};
