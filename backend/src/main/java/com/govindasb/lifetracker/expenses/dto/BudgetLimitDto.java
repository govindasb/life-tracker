package com.govindasb.lifetracker.expenses.dto;

import java.math.BigDecimal;

public record BudgetLimitDto(
        Long id,
        String category,
        BigDecimal monthlyLimit,
        int warningThresholdPct,
        boolean active
) {
}
