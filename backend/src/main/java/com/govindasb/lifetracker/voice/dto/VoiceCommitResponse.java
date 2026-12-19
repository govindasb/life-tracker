package com.govindasb.lifetracker.voice.dto;

import com.govindasb.lifetracker.expenses.dto.BudgetAlertDto;

import java.util.List;

public record VoiceCommitResponse(
        int habitsSaved,
        List<String> habitsSkipped,
        int foodLogsSaved,
        int expensesSaved,
        int diaryEntriesSaved,
        List<BudgetAlertDto> triggeredAlerts
) {
}
