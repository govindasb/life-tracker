import type { ExpenseTransactionDto } from '../../expenses/types/expense.types';
import type { FoodLogDto } from '../../food/types/food.types';
import type { HabitPolarity } from '../../habits/types/habit.types';

export type DiaryEntryType = 'NOTE' | 'WORKOUT' | 'WORK' | 'MOOD';

export type DiaryEntrySource = 'MANUAL' | 'VOICE';

export interface DiaryEntryDto {
  id: number;
  logDate: string;
  entryTime: string;
  entryType: DiaryEntryType;
  moodScore: number | null;
  content: string | null;
  source: DiaryEntrySource;
  updatedAt: string | null;
}

export interface SaveDiaryEntryRequestDto {
  logDate: string;
  entryTime: string;
  entryType: DiaryEntryType;
  moodScore: number | null;
  content: string | null;
}

export interface CalendarEventDto {
  id: string;
  title: string;
  startTime: string | null;
  endTime: string | null;
  allDay: boolean;
  location: string | null;
  htmlLink: string | null;
}

export interface GoogleCalendarStatusDto {
  configured: boolean;
  connected: boolean;
  connectUrl: string | null;
  message: string;
}

export interface DiaryDayBadgeDto {
  date: string;
  diaryEntryCount: number;
  latestMoodScore: number | null;
  habitsLoggedCount: number;
  foodCount: number;
  totalCalories: number;
  transactionCount: number;
  totalSpend: number;
}

export interface DiaryMonthResponseDto {
  month: string;
  googleCalendarStatus: GoogleCalendarStatusDto;
  days: DiaryDayBadgeDto[];
}

export interface DayHabitItemDto {
  habitKey: string;
  name: string;
  polarity: HabitPolarity;
  completed: boolean;
}

export interface DiaryDayDetailResponseDto {
  date: string;
  entries: DiaryEntryDto[];
  habits: DayHabitItemDto[];
  totalCalories: number;
  dailyCalorieTarget: number;
  foodLogs: FoodLogDto[];
  totalSpend: number;
  transactions: ExpenseTransactionDto[];
  googleCalendarStatus: GoogleCalendarStatusDto;
  calendarEvents: CalendarEventDto[];
}

export interface DiaryEntryFormValues {
  logDate: string;
  entryTime: string;
  entryType: DiaryEntryType;
  moodScore: number | null;
  content: string;
}
