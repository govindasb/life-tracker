package com.govindasb.lifetracker.expenses.dto;

import com.govindasb.lifetracker.expenses.entity.AlertThresholdType;

import java.math.BigDecimal;
import java.time.Instant;

public record BudgetAlertDto(
        Long id,
        String category,
        String billingMonth,
        AlertThresholdType thresholdType,
        BigDecimal spentAmount,
        BigDecimal limitAmount,
        boolean acknowledged,
        Instant createdAt
) {
}
