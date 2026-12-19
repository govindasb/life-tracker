package com.govindasb.lifetracker.diary.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record DiaryDayBadgeDto(
        LocalDate date,
        int diaryEntryCount,
        Short latestMoodScore,
        int habitsLoggedCount,
        int foodCount,
        int totalCalories,
        int transactionCount,
        BigDecimal totalSpend
) {
}
