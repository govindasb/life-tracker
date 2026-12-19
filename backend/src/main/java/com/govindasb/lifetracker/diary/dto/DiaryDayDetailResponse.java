package com.govindasb.lifetracker.diary.dto;

import com.govindasb.lifetracker.expenses.dto.ExpenseTransactionDto;
import com.govindasb.lifetracker.food.dto.FoodLogDto;
import com.govindasb.lifetracker.habits.entity.HabitPolarity;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record DiaryDayDetailResponse(
        LocalDate date,
        List<DiaryEntryDto> entries,
        List<DayHabitItemDto> habits,
        int totalCalories,
        int dailyCalorieTarget,
        List<FoodLogDto> foodLogs,
        BigDecimal totalSpend,
        List<ExpenseTransactionDto> transactions,
        GoogleCalendarStatusDto googleCalendarStatus,
        List<CalendarEventDto> calendarEvents
) {
    public record DayHabitItemDto(
            String habitKey,
            String name,
            HabitPolarity polarity,
            boolean completed
    ) {
    }
}
