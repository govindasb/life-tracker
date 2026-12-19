package com.govindasb.lifetracker.common.system.controller;

import com.govindasb.lifetracker.common.system.dto.SystemStatusResponse;
import com.govindasb.lifetracker.common.system.dto.SystemStatusResponse.ModuleSummary;
import com.govindasb.lifetracker.common.system.service.SystemStatusService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(SystemStatusController.class)
class SystemStatusControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private SystemStatusService systemStatusService;

    @Test
    void getStatusReturnsApplicationAndModules() throws Exception {
        SystemStatusResponse mockResponse = new SystemStatusResponse(
                "life-tracker",
                "UP",
                true,
                "life_tracker_db",
                LocalDate.of(2026, 12, 17),
                Instant.parse("2026-12-17T11:35:00Z"),
                List.of(
                        new ModuleSummary("habits", "Habit Heatmap", "Phase 2", "PLANNED"),
                        new ModuleSummary("food", "Food & Drink Log", "Phase 3", "PLANNED"),
                        new ModuleSummary("expenses", "Expenses & Budgets", "Phase 4", "PLANNED"),
                        new ModuleSummary("diary", "Unified Diary", "Phase 5", "PLANNED"),
                        new ModuleSummary("voice", "Voice Router", "Phase 6", "PLANNED")
                )
        );
        when(systemStatusService.getStatus()).thenReturn(mockResponse);

        mockMvc.perform(get("/api/system/status"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.application").value("life-tracker"))
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.databaseConnected").value(true))
                .andExpect(jsonPath("$.databaseName").value("life_tracker_db"))
                .andExpect(jsonPath("$.modules.length()").value(5));
    }
}
