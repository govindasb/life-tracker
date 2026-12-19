package com.govindasb.lifetracker.common.system.dto;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public record SystemStatusResponse(
        String application,
        String status,
        boolean databaseConnected,
        String databaseName,
        LocalDate serverDate,
        Instant timestamp,
        List<ModuleSummary> modules
) {
    public record ModuleSummary(
            String key,
            String name,
            String phase,
            String status
    ) {
    }
}
