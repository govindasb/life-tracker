package com.govindasb.lifetracker.diary.service;

import com.govindasb.lifetracker.common.exception.ResourceNotFoundException;
import com.govindasb.lifetracker.diary.dto.CalendarEventDto;
import com.govindasb.lifetracker.diary.dto.DiaryDayBadgeDto;
import com.govindasb.lifetracker.diary.dto.DiaryDayDetailResponse;
import com.govindasb.lifetracker.diary.dto.DiaryDayDetailResponse.DayHabitItemDto;
import com.govindasb.lifetracker.diary.dto.DiaryEntryDto;
import com.govindasb.lifetracker.diary.dto.DiaryMonthResponse;
import com.govindasb.lifetracker.diary.dto.GoogleCalendarStatusDto;
import com.govindasb.lifetracker.diary.dto.SaveDiaryEntryRequest;
import com.govindasb.lifetracker.diary.entity.DiaryEntry;
import com.govindasb.lifetracker.diary.entity.DiaryEntrySource;
import com.govindasb.lifetracker.diary.repository.DiaryEntryRepository;
import com.govindasb.lifetracker.expenses.dto.ExpenseTransactionDto;
import com.govindasb.lifetracker.expenses.entity.ExpenseTransaction;
import com.govindasb.lifetracker.expenses.repository.ExpenseTransactionRepository;
import com.govindasb.lifetracker.food.dto.FoodLogDto;
import com.govindasb.lifetracker.food.entity.FoodLog;
import com.govindasb.lifetracker.food.entity.FoodSettings;
import com.govindasb.lifetracker.food.repository.FoodLogRepository;
import com.govindasb.lifetracker.food.repository.FoodSettingsRepository;
import com.govindasb.lifetracker.habits.entity.HabitLog;
import com.govindasb.lifetracker.habits.repository.HabitLogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class DiaryService {

    private final DiaryEntryRepository diaryEntryRepository;
    private final HabitLogRepository habitLogRepository;
    private final FoodLogRepository foodLogRepository;
    private final FoodSettingsRepository foodSettingsRepository;
    private final ExpenseTransactionRepository transactionRepository;
    private final GoogleCalendarService googleCalendarService;

    public DiaryService(
            DiaryEntryRepository diaryEntryRepository,
            HabitLogRepository habitLogRepository,
            FoodLogRepository foodLogRepository,
            FoodSettingsRepository foodSettingsRepository,
            ExpenseTransactionRepository transactionRepository,
            GoogleCalendarService googleCalendarService
    ) {
        this.diaryEntryRepository = diaryEntryRepository;
        this.habitLogRepository = habitLogRepository;
        this.foodLogRepository = foodLogRepository;
        this.foodSettingsRepository = foodSettingsRepository;
        this.transactionRepository = transactionRepository;
        this.googleCalendarService = googleCalendarService;
    }

    @Transactional(readOnly = true)
    public DiaryMonthResponse getMonthOverview(String requestedMonth) {
        YearMonth month = parseYearMonth(requestedMonth);
        LocalDate start = month.atDay(1);
        LocalDate end = month.atEndOfMonth();

        Map<LocalDate, Integer> diaryCountByDate = new HashMap<>();
        Map<LocalDate, Short> latestMoodByDate = new HashMap<>();
        for (DiaryEntry entry : diaryEntryRepository.findByLogDateBetweenOrderByLogDateAscEntryTimeAscIdAsc(start, end)) {
            diaryCountByDate.merge(entry.getLogDate(), 1, Integer::sum);
            if (entry.getMoodScore() != null) {
                latestMoodByDate.put(entry.getLogDate(), entry.getMoodScore());
            }
        }

        Map<LocalDate, Integer> habitsCountByDate = new HashMap<>();
        for (HabitLog log : habitLogRepository.findWithHabitByLogDateBetween(start, end)) {
            habitsCountByDate.merge(log.getLogDate(), 1, Integer::sum);
        }

        Map<LocalDate, Integer> foodCountByDate = new HashMap<>();
        Map<LocalDate, Integer> caloriesByDate = new HashMap<>();
        for (FoodLog food : foodLogRepository.findByConsumedDateBetweenOrderByConsumedDateAscConsumedTimeAsc(start, end)) {
            foodCountByDate.merge(food.getConsumedDate(), 1, Integer::sum);
            if (food.getEstimatedCalories() != null) {
                caloriesByDate.merge(food.getConsumedDate(), food.getEstimatedCalories(), Integer::sum);
            }
        }

        Map<LocalDate, Integer> txCountByDate = new HashMap<>();
        Map<LocalDate, BigDecimal> spendByDate = new HashMap<>();
        for (ExpenseTransaction tx : transactionRepository.findByTxDateBetweenOrderByTxDateDescIdDesc(start, end)) {
            txCountByDate.merge(tx.getTxDate(), 1, Integer::sum);
            spendByDate.merge(tx.getTxDate(), tx.getAmount(), BigDecimal::add);
        }

        List<DiaryDayBadgeDto> days = new ArrayList<>();
        for (int day = 1; day <= month.lengthOfMonth(); day++) {
            LocalDate date = month.atDay(day);
            days.add(new DiaryDayBadgeDto(
                    date,
                    diaryCountByDate.getOrDefault(date, 0),
                    latestMoodByDate.get(date),
                    habitsCountByDate.getOrDefault(date, 0),
                    foodCountByDate.getOrDefault(date, 0),
                    caloriesByDate.getOrDefault(date, 0),
                    txCountByDate.getOrDefault(date, 0),
                    spendByDate.getOrDefault(date, BigDecimal.ZERO)
            ));
        }

        return new DiaryMonthResponse(
                month.toString(),
                googleCalendarService.getStatus(),
                days
        );
    }

    @Transactional
    public DiaryDayDetailResponse getDayDetail(LocalDate date) {
        LocalDate targetDate = date != null ? date : LocalDate.now();

        List<DiaryEntryDto> diaryEntries = diaryEntryRepository
                .findByLogDateOrderByEntryTimeAscIdAsc(targetDate)
                .stream()
                .map(this::toDiaryDto)
                .toList();

        List<DayHabitItemDto> habitItems = habitLogRepository.findWithHabitByLogDate(targetDate)
                .stream()
                .map(log -> new DayHabitItemDto(
                        log.getHabit().getHabitKey(),
                        log.getHabit().getDisplayName(),
                        log.getHabit().getPolarity(),
                        log.isCompleted()
                ))
                .toList();

        List<FoodLog> foodEntities = foodLogRepository.findByConsumedDateOrderByConsumedTimeAscIdAsc(targetDate);
        int totalCalories = foodEntities.stream()
                .mapToInt(f -> f.getEstimatedCalories() != null ? f.getEstimatedCalories() : 0)
                .sum();
        int dailyTarget = foodSettingsRepository.findById(FoodSettings.SINGLETON_ID)
                .map(FoodSettings::getDailyCalorieTarget)
                .orElse(2000);
        List<FoodLogDto> foodDtos = foodEntities.stream().map(this::toFoodDto).toList();

        List<ExpenseTransaction> txEntities = transactionRepository.findByTxDateOrderByIdDesc(targetDate);
        BigDecimal totalSpend = txEntities.stream()
                .map(ExpenseTransaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        List<ExpenseTransactionDto> txDtos = txEntities.stream().map(this::toTxDto).toList();

        GoogleCalendarStatusDto calStatus = googleCalendarService.getStatus();
        List<CalendarEventDto> events = googleCalendarService.listEventsForDate(targetDate);

        return new DiaryDayDetailResponse(
                targetDate,
                diaryEntries,
                habitItems,
                totalCalories,
                dailyTarget,
                foodDtos,
                totalSpend,
                txDtos,
                calStatus,
                events
        );
    }

    @Transactional
    public DiaryEntryDto createEntry(SaveDiaryEntryRequest request) {
        String normalizedContent = normalizeText(request.content());
        validateHasContentOrMood(normalizedContent, request.moodScore());

        DiaryEntry saved = diaryEntryRepository.save(new DiaryEntry(
                request.logDate(),
                request.entryTime(),
                request.entryType(),
                request.moodScore(),
                normalizedContent,
                DiaryEntrySource.MANUAL
        ));
        return toDiaryDto(saved);
    }

    @Transactional
    public DiaryEntryDto updateEntry(Long id, SaveDiaryEntryRequest request) {
        DiaryEntry existing = diaryEntryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("DIARY_ENTRY_NOT_FOUND", "Diary entry #" + id + " was not found"));

        String normalizedContent = normalizeText(request.content());
        validateHasContentOrMood(normalizedContent, request.moodScore());

        existing.setLogDate(request.logDate());
        existing.setEntryTime(request.entryTime());
        existing.setEntryType(request.entryType());
        existing.setMoodScore(request.moodScore());
        existing.setContent(normalizedContent);

        return toDiaryDto(diaryEntryRepository.save(existing));
    }

    @Transactional
    public void deleteEntry(Long id) {
        if (!diaryEntryRepository.existsById(id)) {
            throw new ResourceNotFoundException("DIARY_ENTRY_NOT_FOUND", "Diary entry #" + id + " was not found");
        }
        diaryEntryRepository.deleteById(id);
    }

    private void validateHasContentOrMood(String content, Short moodScore) {
        if ((content == null || content.isBlank()) && moodScore == null) {
            throw new IllegalArgumentException("Please enter a note or select a mood score.");
        }
    }

    private String normalizeText(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private YearMonth parseYearMonth(String value) {
        if (value == null || value.isBlank()) {
            return YearMonth.now();
        }
        try {
            return YearMonth.parse(value.trim());
        } catch (DateTimeParseException ex) {
            throw new IllegalArgumentException("Month must be in YYYY-MM format.");
        }
    }

    private DiaryEntryDto toDiaryDto(DiaryEntry entry) {
        return new DiaryEntryDto(
                entry.getId(),
                entry.getLogDate(),
                entry.getEntryTime(),
                entry.getEntryType(),
                entry.getMoodScore(),
                entry.getContent(),
                entry.getSource(),
                entry.getUpdatedAt()
        );
    }

    private FoodLogDto toFoodDto(FoodLog entity) {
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

    private ExpenseTransactionDto toTxDto(ExpenseTransaction tx) {
        return new ExpenseTransactionDto(
                tx.getId(),
                tx.getTxDate(),
                tx.getAmount(),
                tx.getCategory(),
                tx.getMerchant(),
                tx.getNotes(),
                tx.getSource()
        );
    }
}
