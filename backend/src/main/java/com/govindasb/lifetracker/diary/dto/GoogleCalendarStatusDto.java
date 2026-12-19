package com.govindasb.lifetracker.diary.dto;

public record GoogleCalendarStatusDto(
        boolean configured,
        boolean connected,
        String connectUrl,
        String message
) {
}
