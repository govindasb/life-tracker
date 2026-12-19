package com.govindasb.lifetracker.diary.dto;

import java.util.List;

public record DiaryMonthResponse(
        String month,
        GoogleCalendarStatusDto googleCalendarStatus,
        List<DiaryDayBadgeDto> days
) {
}
