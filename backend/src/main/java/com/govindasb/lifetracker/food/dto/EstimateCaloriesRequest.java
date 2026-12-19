package com.govindasb.lifetracker.food.dto;

import com.govindasb.lifetracker.food.entity.FoodCategory;
import com.govindasb.lifetracker.food.entity.FoodUnit;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record EstimateCaloriesRequest(
        @NotBlank(message = "Food name is required")
        String foodName,

        @NotNull(message = "Quantity is required")
        @DecimalMin(value = "0.01", message = "Quantity must be greater than zero")
        BigDecimal quantity,

        @NotNull(message = "Unit is required")
        FoodUnit unit,

        @NotNull(message = "Category is required")
        FoodCategory category
) {
}
