package com.govindasb.lifetracker.food.dto;

public record EstimateCaloriesResponse(
        boolean available,
        Integer estimatedCalories,
        String reasoning,
        String message
) {
}
