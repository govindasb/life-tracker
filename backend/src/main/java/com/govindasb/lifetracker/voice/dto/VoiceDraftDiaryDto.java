package com.govindasb.lifetracker.voice.dto;

import com.govindasb.lifetracker.diary.entity.DiaryEntryType;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.time.LocalTime;

public record VoiceDraftDiaryDto(
        @NotNull LocalDate logDate,
        @NotNull LocalTime entryTime,
        @NotNull DiaryEntryType entryType,
        @Min(1) @Max(5) Short moodScore,
        String content
) {
}
