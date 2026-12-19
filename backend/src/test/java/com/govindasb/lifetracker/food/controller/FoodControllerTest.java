package com.govindasb.lifetracker.food.controller;

import com.govindasb.lifetracker.food.dto.EstimateCaloriesResponse;
import com.govindasb.lifetracker.food.dto.FoodDayDashboardResponse;
import com.govindasb.lifetracker.food.dto.FoodDayDashboardResponse.DailySummary;
import com.govindasb.lifetracker.food.dto.FoodDayDashboardResponse.NutritionInsights;
import com.govindasb.lifetracker.food.dto.FoodLogDto;
import com.govindasb.lifetracker.food.dto.FoodLogMutationResponse;
import com.govindasb.lifetracker.food.entity.CalorieSource;
import com.govindasb.lifetracker.food.entity.FoodCategory;
import com.govindasb.lifetracker.food.entity.FoodLogSource;
import com.govindasb.lifetracker.food.entity.FoodUnit;
import com.govindasb.lifetracker.food.service.FoodService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(FoodController.class)
class FoodControllerTest {

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private FoodService foodService;

    @Test
    void dayDashboardReturnsSummaryAndEntries() throws Exception {
        LocalDate day = LocalDate.of(2026, 12, 17);
        FoodLogDto dto = new FoodLogDto(
                10L, day, LocalTime.of(12, 30), "Grilled Chicken Bowl",
                new BigDecimal("1"), FoodUnit.BOWL, 540, CalorieSource.MANUAL,
                FoodCategory.MEAL, false, null, FoodLogSource.MANUAL
        );
        FoodDayDashboardResponse dashboard = new FoodDayDashboardResponse(
                day,
                2000,
                false,
                new DailySummary(540, 1460, 27, 1, LocalTime.of(12, 30), LocalTime.of(12, 30), null, 0, 0, BigDecimal.ZERO, 0),
                new NutritionInsights(540, 1.0, 0, BigDecimal.ZERO, 0, 0, BigDecimal.ZERO, 0),
                List.of(dto)
        );
        when(foodService.getDayDashboard(day)).thenReturn(dashboard);

        mvc.perform(get("/api/food/day").param("date", "2026-12-17"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.dailyCalorieTarget").value(2000))
                .andExpect(jsonPath("$.dailySummary.totalCalories").value(540))
                .andExpect(jsonPath("$.entries[0].foodName").value("Grilled Chicken Bowl"));
    }

    @Test
    void createEntryReturnsCreatedAndAutoFlaggedHabits() throws Exception {
        FoodLogDto created = new FoodLogDto(
                11L, LocalDate.of(2026, 12, 17), LocalTime.of(19, 0), "Gelato",
                new BigDecimal("1"), FoodUnit.CUP, 260, CalorieSource.MANUAL,
                FoodCategory.SWEET, true, "After dinner", FoodLogSource.MANUAL
        );
        when(foodService.createLog(any())).thenReturn(
                new FoodLogMutationResponse(created, List.of("Ate Sweet", "Ate Out"))
        );

        mvc.perform(post("/api/food/logs")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "consumedDate": "2026-12-17",
                                  "consumedTime": "19:00",
                                  "foodName": "Gelato",
                                  "quantity": 1,
                                  "unit": "CUP",
                                  "estimatedCalories": 260,
                                  "category": "SWEET",
                                  "ateOut": true,
                                  "notes": "After dinner",
                                  "autoEstimateCalories": false
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.entry.id").value(11))
                .andExpect(jsonPath("$.autoFlaggedHabits[0]").value("Ate Sweet"))
                .andExpect(jsonPath("$.autoFlaggedHabits[1]").value("Ate Out"));
    }

    @Test
    void updateSettingsAndDeleteWorkCleanly() throws Exception {
        when(foodService.updateDailyTarget(any())).thenReturn(1800);

        mvc.perform(put("/api/food/settings")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"dailyCalorieTarget": 1800}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.dailyCalorieTarget").value(1800));

        mvc.perform(delete("/api/food/logs/11"))
                .andExpect(status().isNoContent());

        verify(foodService).deleteLog(eq(11L));
    }

    @Test
    void estimateCaloriesReturnsEstimatorPayload() throws Exception {
        when(foodService.estimateCalories(any())).thenReturn(
                new EstimateCaloriesResponse(true, 420, "Standard bowl portion", null)
        );

        mvc.perform(post("/api/food/estimate-calories")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "foodName": "Chicken Burrito Bowl",
                                  "quantity": 1,
                                  "unit": "BOWL",
                                  "category": "MEAL"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.available").value(true))
                .andExpect(jsonPath("$.estimatedCalories").value(420));
    }
}
