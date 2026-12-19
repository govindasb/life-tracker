package com.govindasb.lifetracker.voice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record VoiceDraftHabitDto(
        @NotBlank(message = "Habit key is required")
        String habitKey,

        @NotNull(message = "Log date is required")
        LocalDate logDate,

        boolean completed
) {
}
