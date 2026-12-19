package com.govindasb.lifetracker.habits.service;

import com.govindasb.lifetracker.habits.dto.HabitStatsDto;
import com.govindasb.lifetracker.habits.entity.HabitPolarity;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.Map;

@Component
public class HabitStatsCalculator {

    public HabitStatsDto calculate(HabitPolarity polarity, int year, LocalDate today, Map<LocalDate, Boolean> logsByDate) {
        int loggedDays = logsByDate.size();
        int winDays = 0;
        for (Boolean completed : logsByDate.values()) {
            if (completed != null && polarity.isWin(completed)) {
                winDays++;
            }
        }

        int winRatePct = loggedDays == 0 ? 0 : (int) Math.round((winDays * 100.0) / loggedDays);

        LocalDate yearStart = LocalDate.of(year, 1, 1);
        LocalDate yearEnd = LocalDate.of(year, 12, 31);
        LocalDate scanEnd = (year == today.getYear()) ? today : yearEnd;

        int bestStreak = 0;
        int running = 0;
        if (!scanEnd.isBefore(yearStart)) {
            for (LocalDate d = yearStart; !d.isAfter(scanEnd); d = d.plusDays(1)) {
                Boolean completed = logsByDate.get(d);
                if (completed != null && polarity.isWin(completed)) {
                    running++;
                    if (running > bestStreak) {
                        bestStreak = running;
                    }
                } else {
                    running = 0;
                }
            }
        }

        int currentStreak = 0;
        LocalDate cursor;
        if (year == today.getYear()) {
            cursor = logsByDate.containsKey(today) ? today : today.minusDays(1);
        } else {
            cursor = yearEnd;
        }

        while (!cursor.isBefore(yearStart)) {
            Boolean completed = logsByDate.get(cursor);
            if (completed != null && polarity.isWin(completed)) {
                currentStreak++;
                cursor = cursor.minusDays(1);
            } else {
                break;
            }
        }

        return new HabitStatsDto(currentStreak, bestStreak, loggedDays, winDays, winRatePct);
    }
}
