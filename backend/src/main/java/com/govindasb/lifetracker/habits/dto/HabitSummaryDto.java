package com.govindasb.lifetracker.habits.dto;

import com.govindasb.lifetracker.habits.entity.HabitPolarity;

public record HabitSummaryDto(
        Long id,
        String habitKey,
        String displayName,
        HabitPolarity polarity,
        int sortOrder,
        boolean active,
        boolean loggedToday,
        Boolean todayCompleted
) {
}
