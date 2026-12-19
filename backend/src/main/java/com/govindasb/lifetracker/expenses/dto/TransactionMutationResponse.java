package com.govindasb.lifetracker.expenses.dto;

import java.util.List;

public record TransactionMutationResponse(
        ExpenseTransactionDto transaction,
        List<BudgetAlertDto> triggeredAlerts
) {
}
