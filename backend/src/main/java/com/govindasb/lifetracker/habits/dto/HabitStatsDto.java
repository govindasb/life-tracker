package com.govindasb.lifetracker.habits.dto;

public record HabitStatsDto(
        int currentStreak,
        int bestStreak,
        int loggedDays,
        int winDays,
        int winRatePct
) {
}
