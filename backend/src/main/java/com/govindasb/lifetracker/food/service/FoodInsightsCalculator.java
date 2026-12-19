package com.govindasb.lifetracker.food.service;

import com.govindasb.lifetracker.food.dto.FoodDayDashboardResponse.DailySummary;
import com.govindasb.lifetracker.food.dto.FoodDayDashboardResponse.NutritionInsights;
import com.govindasb.lifetracker.food.entity.FoodCategory;
import com.govindasb.lifetracker.food.entity.FoodLog;
import com.govindasb.lifetracker.food.entity.FoodUnit;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Component
public class FoodInsightsCalculator {

    public DailySummary summarizeDay(List<FoodLog> dayEntries, int dailyTarget) {
        int totalCalories = 0;
        int sweetCount = 0;
        int ateOutCount = 0;
        BigDecimal alcoholDrinks = BigDecimal.ZERO;
        int alcoholCalories = 0;
        LocalTime earliest = null;
        LocalTime latest = null;

        for (FoodLog entry : dayEntries) {
            int kcal = entry.getEstimatedCalories() != null ? entry.getEstimatedCalories() : 0;
            totalCalories += kcal;

            if (entry.getCategory() == FoodCategory.SWEET) {
                sweetCount++;
            }
            if (entry.isAteOut()) {
                ateOutCount++;
            }
            if (entry.getCategory() == FoodCategory.ALCOHOL) {
                alcoholDrinks = alcoholDrinks.add(resolveDrinkUnits(entry));
                alcoholCalories += kcal;
            }

            LocalTime t = entry.getConsumedTime();
            if (earliest == null || t.isBefore(earliest)) {
                earliest = t;
            }
            if (latest == null || t.isAfter(latest)) {
                latest = t;
            }
        }

        int remaining = dailyTarget - totalCalories;
        int utilizationPct = dailyTarget <= 0 ? 0 : (int) Math.round((totalCalories * 100.0) / dailyTarget);
        Integer eatingWindowMinutes = (earliest != null && latest != null && dayEntries.size() >= 2)
                ? (int) Duration.between(earliest, latest).toMinutes()
                : null;

        return new DailySummary(
                totalCalories,
                remaining,
                utilizationPct,
                dayEntries.size(),
                earliest,
                latest,
                eatingWindowMinutes,
                sweetCount,
                ateOutCount,
                alcoholDrinks,
                alcoholCalories
        );
    }

    public NutritionInsights summarizeTrends(
            List<FoodLog> last7DaysLogs,
            List<FoodLog> monthAlcoholLogs
    ) {
        Map<LocalDate, Integer> caloriesPerDay = new HashMap<>();
        Map<LocalDate, Integer> countPerDay = new HashMap<>();

        int weeklyAlcoholEntries = 0;
        BigDecimal weeklyAlcoholDrinks = BigDecimal.ZERO;
        int weeklyAlcoholCalories = 0;

        for (FoodLog entry : last7DaysLogs) {
            int kcal = entry.getEstimatedCalories() != null ? entry.getEstimatedCalories() : 0;
            caloriesPerDay.merge(entry.getConsumedDate(), kcal, Integer::sum);
            countPerDay.merge(entry.getConsumedDate(), 1, Integer::sum);

            if (entry.getCategory() == FoodCategory.ALCOHOL) {
                weeklyAlcoholEntries++;
                weeklyAlcoholDrinks = weeklyAlcoholDrinks.add(resolveDrinkUnits(entry));
                weeklyAlcoholCalories += kcal;
            }
        }

        int activeDays = countPerDay.size();
        int avgCalories = activeDays == 0
                ? 0
                : (int) Math.round(caloriesPerDay.values().stream().mapToInt(Integer::intValue).sum() / (double) activeDays);
        double avgEntries = activeDays == 0
                ? 0.0
                : Math.round((last7DaysLogs.size() / (double) activeDays) * 10.0) / 10.0;

        int monthlyAlcoholEntries = monthAlcoholLogs.size();
        BigDecimal monthlyAlcoholDrinks = BigDecimal.ZERO;
        int monthlyAlcoholCalories = 0;
        for (FoodLog entry : monthAlcoholLogs) {
            monthlyAlcoholDrinks = monthlyAlcoholDrinks.add(resolveDrinkUnits(entry));
            monthlyAlcoholCalories += entry.getEstimatedCalories() != null ? entry.getEstimatedCalories() : 0;
        }

        return new NutritionInsights(
                avgCalories,
                avgEntries,
                weeklyAlcoholEntries,
                weeklyAlcoholDrinks,
                weeklyAlcoholCalories,
                monthlyAlcoholEntries,
                monthlyAlcoholDrinks,
                monthlyAlcoholCalories
        );
    }

    private BigDecimal resolveDrinkUnits(FoodLog entry) {
        return entry.getUnit() == FoodUnit.DRINK ? entry.getQuantity() : BigDecimal.ONE;
    }
}
