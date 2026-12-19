package com.govindasb.lifetracker.expenses.dto;

import java.util.List;

public record BudgetMutationResponse(
        BudgetLimitDto budget,
        List<BudgetAlertDto> triggeredAlerts
) {
}
