package com.govindasb.lifetracker.habits.controller;

import com.govindasb.lifetracker.habits.dto.CreateHabitRequest;
import com.govindasb.lifetracker.habits.dto.HabitHeatmapResponse;
import com.govindasb.lifetracker.habits.dto.HabitSummaryDto;
import com.govindasb.lifetracker.habits.dto.LogTodayHabitRequest;
import com.govindasb.lifetracker.habits.service.HabitService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/habits")
public class HabitController {

    private final HabitService habitService;

    public HabitController(HabitService habitService) {
        this.habitService = habitService;
    }

    @GetMapping
    public List<HabitSummaryDto> listHabits() {
        return habitService.listHabits();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public HabitSummaryDto createHabit(@Valid @RequestBody CreateHabitRequest request) {
        return habitService.createHabit(request);
    }

    @GetMapping("/{habitKey}/heatmap")
    public HabitHeatmapResponse getHeatmap(
            @PathVariable String habitKey,
            @RequestParam(required = false) Integer year
    ) {
        return habitService.getHeatmap(habitKey, year);
    }

    @PostMapping("/{habitKey}/logs/today")
    @ResponseStatus(HttpStatus.CREATED)
    public HabitHeatmapResponse logToday(
            @PathVariable String habitKey,
            @Valid @RequestBody LogTodayHabitRequest request
    ) {
        return habitService.logToday(habitKey, request);
    }
}
