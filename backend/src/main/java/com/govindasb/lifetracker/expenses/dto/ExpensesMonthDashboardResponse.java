package com.govindasb.lifetracker.expenses.dto;

import java.math.BigDecimal;
import java.util.List;

public record ExpensesMonthDashboardResponse(
        String billingMonth,
        BigDecimal totalSpent,
        BigDecimal totalBudgeted,
        BigDecimal remainingBudget,
        int overallUtilizationPct,
        int transactionCount,
        List<CategoryBudgetProgressDto> categories,
        List<BudgetAlertDto> activeAlerts,
        List<ExpenseTransactionDto> transactions
) {
}
