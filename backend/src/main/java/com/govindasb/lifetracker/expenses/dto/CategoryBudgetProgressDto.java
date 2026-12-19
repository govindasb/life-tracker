package com.govindasb.lifetracker.expenses.dto;

import java.math.BigDecimal;

public record CategoryBudgetProgressDto(
        Long budgetId,
        String category,
        BigDecimal monthlyLimit,
        int warningThresholdPct,
        BigDecimal spentAmount,
        BigDecimal remainingAmount,
        int utilizationPct,
        String status,
        int transactionCount
) {
}
