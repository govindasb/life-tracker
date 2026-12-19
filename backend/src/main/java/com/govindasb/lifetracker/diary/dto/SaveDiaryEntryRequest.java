package com.govindasb.lifetracker.diary.dto;

import com.govindasb.lifetracker.diary.entity.DiaryEntryType;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.time.LocalTime;

public record SaveDiaryEntryRequest(
        @NotNull(message = "Date is required")
        LocalDate logDate,

        @NotNull(message = "Time is required")
        LocalTime entryTime,

        @NotNull(message = "Entry type is required")
        DiaryEntryType entryType,

        @Min(value = 1, message = "Mood score must be between 1 and 5")
        @Max(value = 5, message = "Mood score must be between 1 and 5")
        Short moodScore,

        @Size(max = 4000, message = "Content must be at most 4000 characters")
        String content
) {
}
