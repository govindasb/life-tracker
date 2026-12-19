package com.govindasb.lifetracker.voice.dto;

import com.govindasb.lifetracker.food.entity.FoodCategory;
import com.govindasb.lifetracker.food.entity.FoodUnit;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

public record VoiceDraftFoodDto(
        @NotNull LocalDate consumedDate,
        @NotNull LocalTime consumedTime,
        @NotBlank String foodName,
        @NotNull @DecimalMin("0.01") BigDecimal quantity,
        @NotNull FoodUnit unit,
        @Min(0) Integer estimatedCalories,
        @NotNull FoodCategory category,
        boolean ateOut,
        String notes
) {
}
