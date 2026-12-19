package com.govindasb.lifetracker.food.controller;

import com.govindasb.lifetracker.food.dto.EstimateCaloriesRequest;
import com.govindasb.lifetracker.food.dto.EstimateCaloriesResponse;
import com.govindasb.lifetracker.food.dto.FoodDayDashboardResponse;
import com.govindasb.lifetracker.food.dto.FoodLogMutationResponse;
import com.govindasb.lifetracker.food.dto.SaveFoodLogRequest;
import com.govindasb.lifetracker.food.dto.UpdateFoodSettingsRequest;
import com.govindasb.lifetracker.food.service.FoodService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/food")
public class FoodController {

    private final FoodService service;

    public FoodController(FoodService service) {
        this.service = service;
    }

    @GetMapping("/day")
    public FoodDayDashboardResponse dayDashboard(
            @RequestParam(name = "date", required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return service.getDayDashboard(date);
    }

    @PostMapping("/logs")
    public ResponseEntity<FoodLogMutationResponse> addEntry(@Valid @RequestBody SaveFoodLogRequest payload) {
        FoodLogMutationResponse result = service.createLog(payload);
        return ResponseEntity.status(HttpStatus.CREATED).body(result);
    }

    @PutMapping("/logs/{id}")
    public FoodLogMutationResponse editEntry(
            @PathVariable("id") Long id,
            @Valid @RequestBody SaveFoodLogRequest payload
    ) {
        return service.updateLog(id, payload);
    }

    @DeleteMapping("/logs/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeEntry(@PathVariable("id") Long id) {
        service.deleteLog(id);
    }

    @PutMapping("/settings")
    public Map<String, Integer> saveTarget(@Valid @RequestBody UpdateFoodSettingsRequest payload) {
        int updatedTarget = service.updateDailyTarget(payload);
        return Map.of("dailyCalorieTarget", updatedTarget);
    }

    @PostMapping("/estimate-calories")
    public EstimateCaloriesResponse estimate(@Valid @RequestBody EstimateCaloriesRequest payload) {
        return service.estimateCalories(payload);
    }
}
