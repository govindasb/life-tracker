package com.govindasb.lifetracker.food.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record UpdateFoodSettingsRequest(
        @NotNull(message = "Daily calorie target is required")
        @Min(value = 500, message = "Daily calorie target must be at least 500 kcal")
        @Max(value = 10000, message = "Daily calorie target must be at most 10000 kcal")
        Integer dailyCalorieTarget
) {
}
