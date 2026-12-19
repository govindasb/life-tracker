package com.govindasb.lifetracker.diary.dto;

public record CalendarEventDto(
        String id,
        String title,
        String startTime,
        String endTime,
        boolean allDay,
        String location,
        String htmlLink
) {
}
