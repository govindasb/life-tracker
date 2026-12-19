package com.govindasb.lifetracker.diary.dto;

import com.govindasb.lifetracker.diary.entity.DiaryEntrySource;
import com.govindasb.lifetracker.diary.entity.DiaryEntryType;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;

public record DiaryEntryDto(
        Long id,
        LocalDate logDate,
        LocalTime entryTime,
        DiaryEntryType entryType,
        Short moodScore,
        String content,
        DiaryEntrySource source,
        Instant updatedAt
) {
}
