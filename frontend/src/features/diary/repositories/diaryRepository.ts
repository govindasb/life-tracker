import { httpClient } from '../../../shared/api/httpClient';
import type {
  DiaryDayDetailResponseDto,
  DiaryEntryDto,
  DiaryMonthResponseDto,
  SaveDiaryEntryRequestDto,
} from '../types/diary.types';

export const diaryRepository = {
  getMonthOverview(month?: string): Promise<DiaryMonthResponseDto> {
    const query = month ? `?month=${encodeURIComponent(month)}` : '';
    return httpClient.get<DiaryMonthResponseDto>(`/api/diary/month${query}`);
  },

  getDayDetail(date: string): Promise<DiaryDayDetailResponseDto> {
    return httpClient.get<DiaryDayDetailResponseDto>(`/api/diary/day/${encodeURIComponent(date)}`);
  },

  createEntry(payload: SaveDiaryEntryRequestDto): Promise<DiaryEntryDto> {
    return httpClient.post<DiaryEntryDto>('/api/diary/entries', payload);
  },

  updateEntry(id: number, payload: SaveDiaryEntryRequestDto): Promise<DiaryEntryDto> {
    return httpClient.put<DiaryEntryDto>(`/api/diary/entries/${id}`, payload);
  },

  deleteEntry(id: number): Promise<void> {
    return httpClient.delete<void>(`/api/diary/entries/${id}`);
  },

  disconnectGoogleCalendar(): Promise<void> {
    return httpClient.delete<void>('/api/integrations/google-calendar/disconnect');
  },
};
