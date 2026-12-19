package com.govindasb.lifetracker.expenses.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record SaveBudgetLimitRequest(
        @NotBlank(message = "Category name is required")
        @Size(max = 64, message = "Category must be at most 64 characters")
        String category,

        @NotNull(message = "Monthly limit is required")
        @DecimalMin(value = "0.01", message = "Monthly limit must be greater than zero")
        @Digits(integer = 10, fraction = 2, message = "Monthly limit can have at most 2 decimal places")
        BigDecimal monthlyLimit,

        @Min(value = 1, message = "Warning threshold must be between 1 and 100")
        @Max(value = 100, message = "Warning threshold must be between 1 and 100")
        int warningThresholdPct
) {
}
