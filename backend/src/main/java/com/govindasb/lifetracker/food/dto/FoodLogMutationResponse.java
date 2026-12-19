package com.govindasb.lifetracker.food.dto;

import java.util.List;

public record FoodLogMutationResponse(
        FoodLogDto entry,
        List<String> autoFlaggedHabits
) {
}
