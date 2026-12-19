package com.govindasb.lifetracker.habits.dto;

import java.time.LocalDate;
import java.util.List;

public record HabitHeatmapResponse(
        HabitSummaryDto habit,
        int year,
        List<Integer> availableYears,
        LocalDate today,
        boolean lockedForToday,
        Boolean todayCompleted,
        HabitStatsDto stats,
        List<HabitLogEntryDto> logs
) {
}
