package com.govindasb.lifetracker.common.system.service;

import com.govindasb.lifetracker.common.system.dto.SystemStatusResponse;
import com.govindasb.lifetracker.common.system.dto.SystemStatusResponse.ModuleSummary;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

@Service
public class SystemStatusService {

    private final JdbcTemplate jdbcTemplate;

    public SystemStatusService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public SystemStatusResponse getStatus() {
        boolean dbConnected = false;
        String dbName = "unknown";
        try {
            String currentDb = jdbcTemplate.queryForObject("SELECT current_database()", String.class);
            if (currentDb != null && !currentDb.isBlank()) {
                dbConnected = true;
                dbName = currentDb;
            }
        } catch (Exception ignored) {
            dbConnected = false;
        }

        List<ModuleSummary> modules = List.of(
                new ModuleSummary("habits", "Habit Heatmap", "Phase 2", "ACTIVE"),
                new ModuleSummary("food", "Food & Drink Log", "Phase 3", "ACTIVE"),
                new ModuleSummary("expenses", "Expenses & Budgets", "Phase 4", "ACTIVE"),
                new ModuleSummary("diary", "Unified Diary", "Phase 5", "ACTIVE"),
                new ModuleSummary("voice", "Voice Router", "Phase 6", "ACTIVE")
        );

        return new SystemStatusResponse(
                "life-tracker",
                dbConnected ? "UP" : "DEGRADED",
                dbConnected,
                dbName,
                LocalDate.now(),
                Instant.now(),
                modules
        );
    }
}
