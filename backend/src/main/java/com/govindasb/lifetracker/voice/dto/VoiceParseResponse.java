package com.govindasb.lifetracker.voice.dto;

import java.util.List;

public record VoiceParseResponse(
        boolean available,
        String summary,
        String message,
        List<VoiceDraftHabitDto> habits,
        List<VoiceDraftFoodDto> foodLogs,
        List<VoiceDraftExpenseDto> expenses,
        List<VoiceDraftDiaryDto> diaryEntries
) {
}
