package com.govindasb.lifetracker.habits.dto;

import java.time.LocalDate;

public record HabitLogEntryDto(
        LocalDate logDate,
        boolean completed
) {
}
