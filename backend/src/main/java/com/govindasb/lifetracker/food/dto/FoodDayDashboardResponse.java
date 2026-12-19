package com.govindasb.lifetracker.food.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public record FoodDayDashboardResponse(
        LocalDate date,
        int dailyCalorieTarget,
        boolean aiEstimationAvailable,
        DailySummary dailySummary,
        NutritionInsights insights,
        List<FoodLogDto> entries
) {
    public record DailySummary(
            int totalCalories,
            int remainingCalories,
            int targetUtilizationPct,
            int entryCount,
            LocalTime firstMealTime,
            LocalTime lastMealTime,
            Integer eatingWindowMinutes,
            int sweetCount,
            int ateOutCount,
            BigDecimal alcoholDrinksToday,
            int alcoholCaloriesToday
    ) {
    }

    public record NutritionInsights(
            int rolling7DayAvgCalories,
            double rolling7DayAvgEntriesPerDay,
            int weeklyAlcoholEntries,
            BigDecimal weeklyAlcoholDrinks,
            int weeklyAlcoholCalories,
            int monthlyAlcoholEntries,
            BigDecimal monthlyAlcoholDrinks,
            int monthlyAlcoholCalories
    ) {
    }
}
