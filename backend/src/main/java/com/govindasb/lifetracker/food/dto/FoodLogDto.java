package com.govindasb.lifetracker.food.dto;

import com.govindasb.lifetracker.food.entity.CalorieSource;
import com.govindasb.lifetracker.food.entity.FoodCategory;
import com.govindasb.lifetracker.food.entity.FoodLogSource;
import com.govindasb.lifetracker.food.entity.FoodUnit;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

public record FoodLogDto(
        Long id,
        LocalDate consumedDate,
        LocalTime consumedTime,
        String foodName,
        BigDecimal quantity,
        FoodUnit unit,
        Integer estimatedCalories,
        CalorieSource calorieSource,
        FoodCategory category,
        boolean ateOut,
        String notes,
        FoodLogSource source
) {
}
