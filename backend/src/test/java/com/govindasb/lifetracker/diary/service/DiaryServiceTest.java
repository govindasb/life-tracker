package com.govindasb.lifetracker.diary.service;

import com.govindasb.lifetracker.diary.dto.DiaryDayDetailResponse;
import com.govindasb.lifetracker.diary.dto.DiaryMonthResponse;
import com.govindasb.lifetracker.diary.dto.GoogleCalendarStatusDto;
import com.govindasb.lifetracker.diary.entity.DiaryEntry;
import com.govindasb.lifetracker.diary.entity.DiaryEntrySource;
import com.govindasb.lifetracker.diary.entity.DiaryEntryType;
import com.govindasb.lifetracker.diary.repository.DiaryEntryRepository;
import com.govindasb.lifetracker.expenses.entity.ExpenseTransaction;
import com.govindasb.lifetracker.expenses.entity.TransactionSource;
import com.govindasb.lifetracker.expenses.repository.ExpenseTransactionRepository;
import com.govindasb.lifetracker.food.entity.CalorieSource;
import com.govindasb.lifetracker.food.entity.FoodCategory;
import com.govindasb.lifetracker.food.entity.FoodLog;
import com.govindasb.lifetracker.food.entity.FoodLogSource;
import com.govindasb.lifetracker.food.entity.FoodSettings;
import com.govindasb.lifetracker.food.entity.FoodUnit;
import com.govindasb.lifetracker.food.repository.FoodLogRepository;
import com.govindasb.lifetracker.food.repository.FoodSettingsRepository;
import com.govindasb.lifetracker.habits.entity.HabitDefinition;
import com.govindasb.lifetracker.habits.entity.HabitLog;
import com.govindasb.lifetracker.habits.entity.HabitPolarity;
import com.govindasb.lifetracker.habits.repository.HabitLogRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DiaryServiceTest {

    @Mock
    private DiaryEntryRepository diaryRepo;
    @Mock
    private HabitLogRepository habitLogRepo;
    @Mock
    private FoodLogRepository foodLogRepo;
    @Mock
    private FoodSettingsRepository foodSettingsRepo;
    @Mock
    private ExpenseTransactionRepository txRepo;
    @Mock
    private GoogleCalendarService googleCalendarService;

    private DiaryService diaryService;

    @BeforeEach
    void setUp() {
        diaryService = new DiaryService(
                diaryRepo, habitLogRepo, foodLogRepo, foodSettingsRepo, txRepo, googleCalendarService
        );
    }

    @Test
    void getDayDetailAggregatesMultipleEntriesHabitsFoodAndExpenses() {
        LocalDate day = LocalDate.of(2026, 12, 18);
        DiaryEntry morning = new DiaryEntry(day, LocalTime.of(7, 30), DiaryEntryType.WORKOUT, (short) 4, "5k run", DiaryEntrySource.MANUAL);
        DiaryEntry evening = new DiaryEntry(day, LocalTime.of(20, 0), DiaryEntryType.WORK, (short) 5, "Shipped Phase 5", DiaryEntrySource.MANUAL);

        HabitDefinition workout = new HabitDefinition("workout", "Workout", HabitPolarity.POSITIVE, 1);
        HabitLog workoutLog = new HabitLog(workout, day, true);

        FoodLog lunch = new FoodLog(
                day, LocalTime.of(12, 30), "Salmon Bowl", BigDecimal.ONE, FoodUnit.BOWL,
                620, CalorieSource.MANUAL, FoodCategory.MEAL, false, null, FoodLogSource.MANUAL
        );
        ExpenseTransaction coffee = new ExpenseTransaction(
                day, new BigDecimal("6.75"), "Dining", "Blue Bottle", null, TransactionSource.MANUAL
        );

        when(diaryRepo.findByLogDateOrderByEntryTimeAscIdAsc(day)).thenReturn(List.of(morning, evening));
        when(habitLogRepo.findWithHabitByLogDate(day)).thenReturn(List.of(workoutLog));
        when(foodLogRepo.findByConsumedDateOrderByConsumedTimeAscIdAsc(day)).thenReturn(List.of(lunch));
        when(foodSettingsRepo.findById(FoodSettings.SINGLETON_ID)).thenReturn(Optional.of(new FoodSettings(2100)));
        when(txRepo.findByTxDateOrderByIdDesc(day)).thenReturn(List.of(coffee));
        when(googleCalendarService.getStatus()).thenReturn(new GoogleCalendarStatusDto(false, false, null, "Not configured"));
        when(googleCalendarService.listEventsForDate(day)).thenReturn(List.of());

        DiaryDayDetailResponse detail = diaryService.getDayDetail(day);

        assertEquals(2, detail.entries().size());
        assertEquals("5k run", detail.entries().get(0).content());
        assertEquals(Short.valueOf((short) 5), detail.entries().get(1).moodScore());
        assertEquals(1, detail.habits().size());
        assertEquals("Workout", detail.habits().get(0).name());
        assertEquals(620, detail.totalCalories());
        assertEquals(0, new BigDecimal("6.75").compareTo(detail.totalSpend()));
    }

    @Test
    void getMonthOverviewCountsMultipleEntriesAndTakesLatestMood() {
        LocalDate start = LocalDate.of(2026, 12, 1);
        LocalDate end = LocalDate.of(2026, 12, 31);
        LocalDate sampleDay = LocalDate.of(2026, 12, 18);

        DiaryEntry e1 = new DiaryEntry(sampleDay, LocalTime.of(9, 0), DiaryEntryType.MOOD, (short) 3, "Slow morning", DiaryEntrySource.MANUAL);
        DiaryEntry e2 = new DiaryEntry(sampleDay, LocalTime.of(19, 0), DiaryEntryType.NOTE, (short) 5, "Great finish", DiaryEntrySource.MANUAL);

        when(diaryRepo.findByLogDateBetweenOrderByLogDateAscEntryTimeAscIdAsc(start, end)).thenReturn(List.of(e1, e2));
        when(habitLogRepo.findWithHabitByLogDateBetween(start, end)).thenReturn(List.of());
        when(foodLogRepo.findByConsumedDateBetweenOrderByConsumedDateAscConsumedTimeAsc(start, end)).thenReturn(List.of());
        when(txRepo.findByTxDateBetweenOrderByTxDateDescIdDesc(start, end)).thenReturn(List.of());
        when(googleCalendarService.getStatus()).thenReturn(new GoogleCalendarStatusDto(false, false, null, "Not configured"));

        DiaryMonthResponse response = diaryService.getMonthOverview("2026-12");

        assertEquals(31, response.days().size());
        var day18 = response.days().get(17);
        assertEquals(2, day18.diaryEntryCount());
        assertEquals(Short.valueOf((short) 5), day18.latestMoodScore());
    }
}
