package com.govindasb.lifetracker.habits.controller;

import com.govindasb.lifetracker.common.exception.ConflictException;
import com.govindasb.lifetracker.habits.dto.HabitHeatmapResponse;
import com.govindasb.lifetracker.habits.dto.HabitLogEntryDto;
import com.govindasb.lifetracker.habits.dto.HabitStatsDto;
import com.govindasb.lifetracker.habits.dto.HabitSummaryDto;
import com.govindasb.lifetracker.habits.entity.HabitPolarity;
import com.govindasb.lifetracker.habits.service.HabitService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(HabitController.class)
class HabitControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private HabitService habitService;

    @Test
    void listHabitsReturnsSummaries() throws Exception {
        when(habitService.listHabits()).thenReturn(List.of(
                new HabitSummaryDto(1L, "workout", "Workout", HabitPolarity.POSITIVE, 1, true, false, null),
                new HabitSummaryDto(7L, "smoke", "Smoke", HabitPolarity.NEGATIVE, 7, true, true, false)
        ));

        mockMvc.perform(get("/api/habits"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].habitKey").value("workout"))
                .andExpect(jsonPath("$[1].loggedToday").value(true))
                .andExpect(jsonPath("$[1].todayCompleted").value(false));
    }

    @Test
    void logTodayReturnsHeatmapAndLocksToday() throws Exception {
        HabitSummaryDto habit = new HabitSummaryDto(1L, "workout", "Workout", HabitPolarity.POSITIVE, 1, true, true, true);
        HabitHeatmapResponse response = new HabitHeatmapResponse(
                habit,
                2026,
                List.of(2026),
                LocalDate.of(2026, 12, 17),
                true,
                true,
                new HabitStatsDto(1, 1, 1, 1, 100),
                List.of(new HabitLogEntryDto(LocalDate.of(2026, 12, 17), true))
        );
        when(habitService.logToday(eq("workout"), any())).thenReturn(response);

        mockMvc.perform(post("/api/habits/workout/logs/today")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"completed": true, "attested": true}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.lockedForToday").value(true))
                .andExpect(jsonPath("$.todayCompleted").value(true))
                .andExpect(jsonPath("$.stats.currentStreak").value(1));
    }

    @Test
    void logTodayReturnsConflictWhenAlreadyLocked() throws Exception {
        when(habitService.logToday(eq("workout"), any()))
                .thenThrow(new ConflictException("HABIT_ALREADY_LOGGED_TODAY", "Already locked"));

        mockMvc.perform(post("/api/habits/workout/logs/today")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"completed": true, "attested": true}
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("HABIT_ALREADY_LOGGED_TODAY"));
    }
}
