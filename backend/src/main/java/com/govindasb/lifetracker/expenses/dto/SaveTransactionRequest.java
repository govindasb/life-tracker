package com.govindasb.lifetracker.expenses.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public record SaveTransactionRequest(
        @NotNull(message = "Transaction date is required")
        LocalDate txDate,

        @NotNull(message = "Amount is required")
        @DecimalMin(value = "0.01", message = "Amount must be greater than zero")
        @Digits(integer = 10, fraction = 2, message = "Amount can have at most 2 decimal places")
        BigDecimal amount,

        @NotBlank(message = "Category is required")
        @Size(max = 64, message = "Category must be at most 64 characters")
        String category,

        @NotBlank(message = "Merchant or description is required")
        @Size(max = 120, message = "Merchant must be at most 120 characters")
        String merchant,

        @Size(max = 1000, message = "Notes must be at most 1000 characters")
        String notes
) {
}
