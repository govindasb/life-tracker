package com.govindasb.lifetracker.habits.dto;

import jakarta.validation.constraints.NotNull;

public record LogTodayHabitRequest(
        @NotNull(message = "Completed value (Yes/No) is required")
        Boolean completed,

        @NotNull(message = "Attestation confirmation is required")
        Boolean attested
) {
}
