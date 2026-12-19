package com.govindasb.lifetracker.food.service;

import com.govindasb.lifetracker.common.exception.ResourceNotFoundException;
import com.govindasb.lifetracker.food.dto.EstimateCaloriesRequest;
import com.govindasb.lifetracker.food.dto.EstimateCaloriesResponse;
import com.govindasb.lifetracker.food.dto.FoodDayDashboardResponse;
import com.govindasb.lifetracker.food.dto.FoodDayDashboardResponse.DailySummary;
import com.govindasb.lifetracker.food.dto.FoodDayDashboardResponse.NutritionInsights;
import com.govindasb.lifetracker.food.dto.FoodLogDto;
import com.govindasb.lifetracker.food.dto.FoodLogMutationResponse;
import com.govindasb.lifetracker.food.dto.SaveFoodLogRequest;
import com.govindasb.lifetracker.food.dto.UpdateFoodSettingsRequest;
import com.govindasb.lifetracker.food.entity.CalorieSource;
import com.govindasb.lifetracker.food.entity.FoodCategory;
import com.govindasb.lifetracker.food.entity.FoodLog;
import com.govindasb.lifetracker.food.entity.FoodLogSource;
import com.govindasb.lifetracker.food.entity.FoodSettings;
import com.govindasb.lifetracker.food.entity.FoodUnit;
import com.govindasb.lifetracker.food.repository.FoodLogRepository;
import com.govindasb.lifetracker.food.repository.FoodSettingsRepository;
import com.govindasb.lifetracker.habits.service.HabitService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;

@Service
public class FoodService {

    private final FoodLogRepository foodLogRepository;
    private final FoodSettingsRepository foodSettingsRepository;
    private final FoodInsightsCalculator insightsCalculator;
    private final GeminiCalorieEstimator calorieEstimator;
    private final HabitService habitService;

    public FoodService(
            FoodLogRepository foodLogRepository,
            FoodSettingsRepository foodSettingsRepository,
            FoodInsightsCalculator insightsCalculator,
            GeminiCalorieEstimator calorieEstimator,
            HabitService habitService
    ) {
        this.foodLogRepository = foodLogRepository;
        this.foodSettingsRepository = foodSettingsRepository;
        this.insightsCalculator = insightsCalculator;
        this.calorieEstimator = calorieEstimator;
        this.habitService = habitService;
    }

    @Transactional(readOnly = true)
    public FoodDayDashboardResponse getDayDashboard(LocalDate requestedDate) {
        LocalDate targetDate = requestedDate != null ? requestedDate : LocalDate.now();
        int dailyTarget = loadOrDefaultTarget();

        List<FoodLog> dayLogs = foodLogRepository.findByConsumedDateOrderByConsumedTimeAscIdAsc(targetDate);
        List<FoodLog> weekLogs = foodLogRepository.findByConsumedDateBetweenOrderByConsumedDateAscConsumedTimeAsc(
                targetDate.minusDays(6),
                targetDate
        );

        YearMonth month = YearMonth.from(targetDate);
        List<FoodLog> monthAlcoholLogs = foodLogRepository.findByCategoryAndConsumedDateBetween(
                FoodCategory.ALCOHOL,
                month.atDay(1),
                month.atEndOfMonth()
        );

        DailySummary dailySummary = insightsCalculator.summarizeDay(dayLogs, dailyTarget);
        NutritionInsights insights = insightsCalculator.summarizeTrends(weekLogs, monthAlcoholLogs);
        List<FoodLogDto> entryDtos = dayLogs.stream().map(this::toDto).toList();

        return new FoodDayDashboardResponse(
                targetDate,
                dailyTarget,
                calorieEstimator.isConfigured(),
                dailySummary,
                insights,
                entryDtos
        );
    }

    @Transactional
    public FoodLogMutationResponse createLog(SaveFoodLogRequest request) {
        ResolvedCalories resolved = resolveCalories(request);

        FoodLog saved = foodLogRepository.save(new FoodLog(
                request.consumedDate(),
                request.consumedTime(),
                request.foodName().trim(),
                request.quantity(),
                request.unit(),
                resolved.calories(),
                resolved.source(),
                request.category(),
                request.ateOut(),
                normalizeNotes(request.notes()),
                FoodLogSource.MANUAL
        ));

        List<String> autoFlagged = syncExplicitHabitsIfToday(saved);
        return new FoodLogMutationResponse(toDto(saved), autoFlagged);
    }

    @Transactional
    public FoodLogMutationResponse updateLog(Long id, SaveFoodLogRequest request) {
        FoodLog existing = foodLogRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("FOOD_LOG_NOT_FOUND", "Food log #" + id + " was not found"));

        ResolvedCalories resolved = resolveCalories(request);

        existing.setConsumedDate(request.consumedDate());
        existing.setConsumedTime(request.consumedTime());
        existing.setFoodName(request.foodName().trim());
        existing.setQuantity(request.quantity());
        existing.setUnit(request.unit());
        existing.setEstimatedCalories(resolved.calories());
        existing.setCalorieSource(resolved.source());
        existing.setCategory(request.category());
        existing.setAteOut(request.ateOut());
        existing.setNotes(normalizeNotes(request.notes()));

        FoodLog saved = foodLogRepository.save(existing);
        List<String> autoFlagged = syncExplicitHabitsIfToday(saved);
        return new FoodLogMutationResponse(toDto(saved), autoFlagged);
    }

    @Transactional
    public void deleteLog(Long id) {
        if (!foodLogRepository.existsById(id)) {
            throw new ResourceNotFoundException("FOOD_LOG_NOT_FOUND", "Food log #" + id + " was not found");
        }
        foodLogRepository.deleteById(id);
    }

    @Transactional
    public int updateDailyTarget(UpdateFoodSettingsRequest request) {
        FoodSettings settings = foodSettingsRepository.findById(FoodSettings.SINGLETON_ID)
                .orElseGet(() -> new FoodSettings(request.dailyCalorieTarget()));
        settings.setDailyCalorieTarget(request.dailyCalorieTarget());
        return foodSettingsRepository.save(settings).getDailyCalorieTarget();
    }

    public EstimateCaloriesResponse estimateCalories(EstimateCaloriesRequest request) {
        return calorieEstimator.estimate(request);
    }

    private ResolvedCalories resolveCalories(SaveFoodLogRequest request) {
        if (request.estimatedCalories() != null) {
            CalorieSource source = (request.calorieSource() != null && request.calorieSource() != CalorieSource.NONE)
                    ? request.calorieSource()
                    : CalorieSource.MANUAL;
            return new ResolvedCalories(request.estimatedCalories(), source);
        }

        if (request.unit() == FoodUnit.KCAL) {
            int exact = request.quantity().setScale(0, RoundingMode.HALF_UP).intValue();
            return new ResolvedCalories(exact, CalorieSource.MANUAL);
        }

        if (request.autoEstimateCalories() && calorieEstimator.isConfigured()) {
            EstimateCaloriesResponse estimate = calorieEstimator.estimate(new EstimateCaloriesRequest(
                    request.foodName(),
                    request.quantity(),
                    request.unit(),
                    request.category()
            ));
            if (estimate.estimatedCalories() != null) {
                return new ResolvedCalories(estimate.estimatedCalories(), CalorieSource.AI_ESTIMATE);
            }
        }

        return new ResolvedCalories(null, CalorieSource.NONE);
    }

    private List<String> syncExplicitHabitsIfToday(FoodLog entry) {
        List<String> flagged = new ArrayList<>();
        LocalDate today = LocalDate.now();
        if (!today.equals(entry.getConsumedDate())) {
            return flagged;
        }

        if (entry.getCategory() == FoodCategory.SWEET && habitService.logIfUnlogged("ate_sweet", today, true)) {
            flagged.add("Ate Sweet");
        }
        if (entry.getCategory() == FoodCategory.ALCOHOL && habitService.logIfUnlogged("drink", today, true)) {
            flagged.add("Drink");
        }
        if (entry.isAteOut() && habitService.logIfUnlogged("ate_out", today, true)) {
            flagged.add("Ate Out");
        }
        return flagged;
    }

    private int loadOrDefaultTarget() {
        return foodSettingsRepository.findById(FoodSettings.SINGLETON_ID)
                .map(FoodSettings::getDailyCalorieTarget)
                .orElse(2000);
    }

    private String normalizeNotes(String notes) {
        if (notes == null) {
            return null;
        }
        String trimmed = notes.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private FoodLogDto toDto(FoodLog entity) {
        return new FoodLogDto(
                entity.getId(),
                entity.getConsumedDate(),
                entity.getConsumedTime(),
                entity.getFoodName(),
                entity.getQuantity(),
                entity.getUnit(),
                entity.getEstimatedCalories(),
                entity.getCalorieSource(),
                entity.getCategory(),
                entity.isAteOut(),
                entity.getNotes(),
                entity.getSource()
        );
    }

    private record ResolvedCalories(Integer calories, CalorieSource source) {
    }
}
