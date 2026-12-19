package com.govindasb.lifetracker.voice.dto;

import com.govindasb.lifetracker.habits.entity.HabitPolarity;

import java.util.List;

public record VoiceStatusResponse(
        boolean aiConfigured,
        String model,
        List<HabitOptionDto> habits,
        List<String> budgetCategories,
        String message
) {
    public record HabitOptionDto(
            String habitKey,
            String displayName,
            HabitPolarity polarity
    ) {
    }
}
