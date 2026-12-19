package com.govindasb.lifetracker.voice.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;

public record VoiceDraftExpenseDto(
        @NotNull LocalDate txDate,
        @NotNull @DecimalMin("0.01") BigDecimal amount,
        @NotBlank String category,
        @NotBlank String merchant,
        String notes
) {
}
