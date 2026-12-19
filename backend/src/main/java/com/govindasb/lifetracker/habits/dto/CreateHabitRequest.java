package com.govindasb.lifetracker.habits.dto;

import com.govindasb.lifetracker.habits.entity.HabitPolarity;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateHabitRequest(
        @NotBlank(message = "Habit name is required")
        @Size(max = 100, message = "Habit name must be at most 100 characters")
        String displayName,

        @NotNull(message = "Habit polarity is required")
        HabitPolarity polarity,

        @Size(max = 64, message = "Habit key must be at most 64 characters")
        String habitKey
) {
}
