package com.govindasb.lifetracker.voice.dto;

import jakarta.validation.Valid;

import java.util.List;

public record VoiceCommitRequest(
        @Valid List<VoiceDraftHabitDto> habits,
        @Valid List<VoiceDraftFoodDto> foodLogs,
        @Valid List<VoiceDraftExpenseDto> expenses,
        @Valid List<VoiceDraftDiaryDto> diaryEntries
) {
}
