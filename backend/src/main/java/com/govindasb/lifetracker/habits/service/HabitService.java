package com.govindasb.lifetracker.habits.service;

import com.govindasb.lifetracker.common.exception.ConflictException;
import com.govindasb.lifetracker.common.exception.ResourceNotFoundException;
import com.govindasb.lifetracker.habits.dto.CreateHabitRequest;
import com.govindasb.lifetracker.habits.dto.HabitHeatmapResponse;
import com.govindasb.lifetracker.habits.dto.HabitLogEntryDto;
import com.govindasb.lifetracker.habits.dto.HabitStatsDto;
import com.govindasb.lifetracker.habits.dto.HabitSummaryDto;
import com.govindasb.lifetracker.habits.dto.LogTodayHabitRequest;
import com.govindasb.lifetracker.habits.entity.HabitDefinition;
import com.govindasb.lifetracker.habits.entity.HabitLog;
import com.govindasb.lifetracker.habits.repository.HabitDefinitionRepository;
import com.govindasb.lifetracker.habits.repository.HabitLogRepository;
import com.govindasb.lifetracker.habits.validator.HabitValidator;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class HabitService {

    private final HabitDefinitionRepository habitDefinitionRepository;
    private final HabitLogRepository habitLogRepository;
    private final HabitValidator habitValidator;
    private final HabitStatsCalculator statsCalculator;

    public HabitService(
            HabitDefinitionRepository habitDefinitionRepository,
            HabitLogRepository habitLogRepository,
            HabitValidator habitValidator,
            HabitStatsCalculator statsCalculator
    ) {
        this.habitDefinitionRepository = habitDefinitionRepository;
        this.habitLogRepository = habitLogRepository;
        this.habitValidator = habitValidator;
        this.statsCalculator = statsCalculator;
    }

    @Transactional(readOnly = true)
    public List<HabitSummaryDto> listHabits() {
        LocalDate today = LocalDate.now();
        List<HabitDefinition> definitions = habitDefinitionRepository.findByActiveTrueOrderBySortOrderAscIdAsc();
        Map<Long, Boolean> todayLogsByHabitId = new LinkedHashMap<>();
        for (HabitLog log : habitLogRepository.findByLogDate(today)) {
            todayLogsByHabitId.put(log.getHabit().getId(), log.isCompleted());
        }

        return definitions.stream()
                .map(def -> toSummary(def, todayLogsByHabitId.get(def.getId())))
                .toList();
    }

    @Transactional
    public HabitSummaryDto createHabit(CreateHabitRequest request) {
        String habitKey = habitValidator.resolveHabitKey(request);
        if (habitDefinitionRepository.existsByHabitKey(habitKey)) {
            throw new ConflictException("HABIT_ALREADY_EXISTS", "A habit with key '" + habitKey + "' already exists");
        }

        int nextSortOrder = habitDefinitionRepository.findMaxSortOrder() + 1;
        HabitDefinition created = habitDefinitionRepository.save(
                new HabitDefinition(habitKey, request.displayName().trim(), request.polarity(), nextSortOrder)
        );
        return toSummary(created, null);
    }

    @Transactional(readOnly = true)
    public HabitHeatmapResponse getHeatmap(String habitKey, Integer requestedYear) {
        HabitDefinition habit = findHabitOrThrow(habitKey);
        LocalDate today = LocalDate.now();
        int currentYear = today.getYear();
        int year = habitValidator.resolveYear(requestedYear, currentYear);

        LocalDate start = LocalDate.of(year, 1, 1);
        LocalDate end = LocalDate.of(year, 12, 31);
        List<HabitLog> yearLogs = habitLogRepository.findByHabitIdAndLogDateBetweenOrderByLogDateAsc(habit.getId(), start, end);

        Map<LocalDate, Boolean> logsByDate = new LinkedHashMap<>();
        List<HabitLogEntryDto> logDtos = new ArrayList<>(yearLogs.size());
        for (HabitLog log : yearLogs) {
            logsByDate.put(log.getLogDate(), log.isCompleted());
            logDtos.add(new HabitLogEntryDto(log.getLogDate(), log.isCompleted()));
        }

        Optional<HabitLog> todayLogOpt = habitLogRepository.findByHabitIdAndLogDate(habit.getId(), today);
        Boolean todayCompleted = todayLogOpt.map(HabitLog::isCompleted).orElse(null);

        HabitStatsDto stats = statsCalculator.calculate(habit.getPolarity(), year, today, logsByDate);
        List<Integer> availableYears = buildAvailableYears(habit.getId(), currentYear);

        return new HabitHeatmapResponse(
                toSummary(habit, todayCompleted),
                year,
                availableYears,
                today,
                todayCompleted != null,
                todayCompleted,
                stats,
                logDtos
        );
    }

    @Transactional
    public HabitHeatmapResponse logToday(String habitKey, LogTodayHabitRequest request) {
        habitValidator.validateTodayLog(request);
        HabitDefinition habit = findHabitOrThrow(habitKey);
        LocalDate today = LocalDate.now();

        if (habitLogRepository.existsByHabitIdAndLogDate(habit.getId(), today)) {
            throw new ConflictException(
                    "HABIT_ALREADY_LOGGED_TODAY",
                    "Today's log for '" + habit.getDisplayName() + "' is already locked"
            );
        }

        habitLogRepository.save(new HabitLog(habit, today, request.completed()));
        return getHeatmap(habitKey, today.getYear());
    }

    @Transactional
    public boolean logIfUnlogged(String habitKey, LocalDate date, boolean completed) {
        Optional<HabitDefinition> habitOpt = habitDefinitionRepository.findByHabitKey(habitKey);
        if (habitOpt.isEmpty()) {
            return false;
        }
        HabitDefinition habit = habitOpt.get();
        if (habitLogRepository.existsByHabitIdAndLogDate(habit.getId(), date)) {
            return false;
        }
        habitLogRepository.save(new HabitLog(habit, date, completed));
        return true;
    }

    private HabitDefinition findHabitOrThrow(String habitKey) {
        return habitDefinitionRepository.findByHabitKey(habitKey)
                .orElseThrow(() -> new ResourceNotFoundException("HABIT_NOT_FOUND", "Habit '" + habitKey + "' was not found"));
    }

    private List<Integer> buildAvailableYears(Long habitId, int currentYear) {
        int earliestYear = habitLogRepository.findEarliestLogDateByHabitId(habitId)
                .map(LocalDate::getYear)
                .orElse(currentYear);
        int startYear = Math.min(earliestYear, currentYear);

        List<Integer> years = new ArrayList<>();
        for (int y = currentYear; y >= startYear; y--) {
            years.add(y);
        }
        return years;
    }

    private HabitSummaryDto toSummary(HabitDefinition def, Boolean todayCompleted) {
        return new HabitSummaryDto(
                def.getId(),
                def.getHabitKey(),
                def.getDisplayName(),
                def.getPolarity(),
                def.getSortOrder(),
                def.isActive(),
                todayCompleted != null,
                todayCompleted
        );
    }
}
