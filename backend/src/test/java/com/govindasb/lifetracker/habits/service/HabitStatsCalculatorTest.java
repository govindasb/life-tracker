package com.govindasb.lifetracker.habits.service;

import com.govindasb.lifetracker.habits.dto.HabitStatsDto;
import com.govindasb.lifetracker.habits.entity.HabitPolarity;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

class HabitStatsCalculatorTest {

    private final HabitStatsCalculator calculator = new HabitStatsCalculator();

    @Test
    void positivePolarityCountsYesAsWinAndPreservesYesterdayStreakWhenTodayUnlogged() {
        LocalDate today = LocalDate.of(2026, 12, 17);
        Map<LocalDate, Boolean> logs = Map.of(
                LocalDate.of(2026, 12, 14), true,
                LocalDate.of(2026, 12, 15), true,
                LocalDate.of(2026, 12, 16), true,
                LocalDate.of(2026, 12, 10), false
        );

        HabitStatsDto stats = calculator.calculate(HabitPolarity.POSITIVE, 2026, today, logs);

        assertThat(stats.currentStreak()).isEqualTo(3);
        assertThat(stats.bestStreak()).isEqualTo(3);
        assertThat(stats.loggedDays()).isEqualTo(4);
        assertThat(stats.winDays()).isEqualTo(3);
        assertThat(stats.winRatePct()).isEqualTo(75);
    }

    @Test
    void negativePolarityCountsNoAsWinAndResetsStreakOnYes() {
        LocalDate today = LocalDate.of(2026, 12, 17);
        Map<LocalDate, Boolean> logs = Map.of(
                LocalDate.of(2026, 12, 13), false,
                LocalDate.of(2026, 12, 14), false,
                LocalDate.of(2026, 12, 15), false,
                LocalDate.of(2026, 12, 16), false,
                LocalDate.of(2026, 12, 17), true
        );

        HabitStatsDto stats = calculator.calculate(HabitPolarity.NEGATIVE, 2026, today, logs);

        assertThat(stats.currentStreak()).isEqualTo(0);
        assertThat(stats.bestStreak()).isEqualTo(4);
        assertThat(stats.loggedDays()).isEqualTo(5);
        assertThat(stats.winDays()).isEqualTo(4);
        assertThat(stats.winRatePct()).isEqualTo(80);
    }
}
