package com.govindasb.lifetracker.food.dto;

import com.govindasb.lifetracker.food.entity.CalorieSource;
import com.govindasb.lifetracker.food.entity.FoodCategory;
import com.govindasb.lifetracker.food.entity.FoodUnit;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

public record SaveFoodLogRequest(
        @NotNull(message = "Date is required")
        LocalDate consumedDate,

        @NotNull(message = "Time is required")
        LocalTime consumedTime,

        @NotBlank(message = "Food or drink name is required")
        @Size(max = 160, message = "Name must be at most 160 characters")
        String foodName,

        @NotNull(message = "Quantity is required")
        @DecimalMin(value = "0.01", message = "Quantity must be greater than zero")
        BigDecimal quantity,

        @NotNull(message = "Unit is required")
        FoodUnit unit,

        @Min(value = 0, message = "Estimated calories cannot be negative")
        Integer estimatedCalories,

        CalorieSource calorieSource,

        @NotNull(message = "Category is required")
        FoodCategory category,

        boolean ateOut,

        @Size(max = 1000, message = "Notes must be at most 1000 characters")
        String notes,

        boolean autoEstimateCalories
) {
}
