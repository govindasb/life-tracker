package com.govindasb.lifetracker.food.service;

import com.govindasb.lifetracker.food.dto.FoodDayDashboardResponse.DailySummary;
import com.govindasb.lifetracker.food.dto.FoodDayDashboardResponse.NutritionInsights;
import com.govindasb.lifetracker.food.entity.CalorieSource;
import com.govindasb.lifetracker.food.entity.FoodCategory;
import com.govindasb.lifetracker.food.entity.FoodLog;
import com.govindasb.lifetracker.food.entity.FoodLogSource;
import com.govindasb.lifetracker.food.entity.FoodUnit;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

class FoodInsightsCalculatorTest {

    private final FoodInsightsCalculator calculator = new FoodInsightsCalculator();

    @Test
    void summarizeDayComputesCaloriesWindowAndCounters() {
        LocalDate day = LocalDate.of(2026, 12, 17);
        List<FoodLog> logs = List.of(
                entry(day, LocalTime.of(8, 30), "Oatmeal", "1", FoodUnit.BOWL, 350, FoodCategory.MEAL, false),
                entry(day, LocalTime.of(13, 15), "Chicken Salad", "1", FoodUnit.PLATE, 520, FoodCategory.MEAL, true),
                entry(day, LocalTime.of(16, 0), "Brownie", "1", FoodUnit.PIECE, 280, FoodCategory.SWEET, false),
                entry(day, LocalTime.of(20, 0), "IPA Beer", "2", FoodUnit.DRINK, 400, FoodCategory.ALCOHOL, true),
                entry(day, LocalTime.of(21, 0), "Protein Scoop", "1", FoodUnit.SERVING, 120, FoodCategory.OTHER, false)
        );

        DailySummary summary = calculator.summarizeDay(logs, 2000);

        assertEquals(1670, summary.totalCalories());
        assertEquals(330, summary.remainingCalories());
        assertEquals(84, summary.targetUtilizationPct());
        assertEquals(5, summary.entryCount());
        assertEquals(LocalTime.of(8, 30), summary.firstMealTime());
        assertEquals(LocalTime.of(21, 0), summary.lastMealTime());
        assertEquals(750, summary.eatingWindowMinutes());
        assertEquals(1, summary.sweetCount());
        assertEquals(2, summary.ateOutCount());
        assertEquals(0, new BigDecimal("2").compareTo(summary.alcoholDrinksToday()));
        assertEquals(400, summary.alcoholCaloriesToday());
    }

    @Test
    void summarizeDayHandlesEmptyDayWithoutEatingWindow() {
        DailySummary summary = calculator.summarizeDay(List.of(), 2000);

        assertEquals(0, summary.totalCalories());
        assertEquals(2000, summary.remainingCalories());
        assertEquals(0, summary.entryCount());
        assertNull(summary.firstMealTime());
        assertNull(summary.eatingWindowMinutes());
    }

    @Test
    void summarizeTrendsComputesAveragesAndAlcoholRollups() {
        LocalDate d1 = LocalDate.of(2026, 12, 15);
        LocalDate d2 = LocalDate.of(2026, 12, 17);

        List<FoodLog> weekLogs = List.of(
                entry(d1, LocalTime.of(9, 0), "Eggs", "2", FoodUnit.PIECE, 180, FoodCategory.MEAL, false),
                entry(d1, LocalTime.of(19, 30), "Wine", "1.5", FoodUnit.DRINK, 220, FoodCategory.ALCOHOL, false),
                entry(d2, LocalTime.of(12, 0), "Rice Bowl", "1", FoodUnit.BOWL, 600, FoodCategory.MEAL, true)
        );
        List<FoodLog> monthAlcohol = List.of(
                entry(LocalDate.of(2026, 12, 4), LocalTime.of(20, 0), "Lager", "355", FoodUnit.ML, 150, FoodCategory.ALCOHOL, true),
                entry(d1, LocalTime.of(19, 30), "Wine", "1.5", FoodUnit.DRINK, 220, FoodCategory.ALCOHOL, false)
        );

        NutritionInsights insights = calculator.summarizeTrends(weekLogs, monthAlcohol);

        assertEquals(500, insights.rolling7DayAvgCalories());
        assertEquals(1.5, insights.rolling7DayAvgEntriesPerDay());
        assertEquals(1, insights.weeklyAlcoholEntries());
        assertEquals(0, new BigDecimal("1.5").compareTo(insights.weeklyAlcoholDrinks()));
        assertEquals(220, insights.weeklyAlcoholCalories());
        assertEquals(2, insights.monthlyAlcoholEntries());
        assertEquals(0, new BigDecimal("2.5").compareTo(insights.monthlyAlcoholDrinks()));
        assertEquals(370, insights.monthlyAlcoholCalories());
    }

    private FoodLog entry(
            LocalDate date,
            LocalTime time,
            String name,
            String qty,
            FoodUnit unit,
            Integer kcal,
            FoodCategory category,
            boolean ateOut
    ) {
        return new FoodLog(
                date,
                time,
                name,
                new BigDecimal(qty),
                unit,
                kcal,
                kcal != null ? CalorieSource.MANUAL : CalorieSource.NONE,
                category,
                ateOut,
                null,
                FoodLogSource.MANUAL
        );
    }
}
