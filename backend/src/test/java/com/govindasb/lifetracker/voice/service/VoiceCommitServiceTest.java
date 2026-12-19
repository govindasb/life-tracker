package com.govindasb.lifetracker.voice.service;

import com.govindasb.lifetracker.diary.entity.DiaryEntry;
import com.govindasb.lifetracker.diary.entity.DiaryEntryType;
import com.govindasb.lifetracker.diary.repository.DiaryEntryRepository;
import com.govindasb.lifetracker.expenses.dto.BudgetAlertDto;
import com.govindasb.lifetracker.expenses.entity.AlertThresholdType;
import com.govindasb.lifetracker.expenses.entity.BudgetLimit;
import com.govindasb.lifetracker.expenses.entity.ExpenseTransaction;
import com.govindasb.lifetracker.expenses.repository.BudgetLimitRepository;
import com.govindasb.lifetracker.expenses.repository.ExpenseTransactionRepository;
import com.govindasb.lifetracker.expenses.service.BudgetAlertService;
import com.govindasb.lifetracker.food.entity.FoodCategory;
import com.govindasb.lifetracker.food.entity.FoodLog;
import com.govindasb.lifetracker.food.entity.FoodUnit;
import com.govindasb.lifetracker.food.repository.FoodLogRepository;
import com.govindasb.lifetracker.habits.service.HabitService;
import com.govindasb.lifetracker.voice.dto.VoiceCommitRequest;
import com.govindasb.lifetracker.voice.dto.VoiceCommitResponse;
import com.govindasb.lifetracker.voice.dto.VoiceDraftDiaryDto;
import com.govindasb.lifetracker.voice.dto.VoiceDraftExpenseDto;
import com.govindasb.lifetracker.voice.dto.VoiceDraftFoodDto;
import com.govindasb.lifetracker.voice.dto.VoiceDraftHabitDto;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.YearMonth;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class VoiceCommitServiceTest {

    @Mock
    private HabitService habitService;
    @Mock
    private FoodLogRepository foodLogRepository;
    @Mock
    private ExpenseTransactionRepository transactionRepository;
    @Mock
    private BudgetLimitRepository budgetLimitRepository;
    @Mock
    private BudgetAlertService budgetAlertService;
    @Mock
    private DiaryEntryRepository diaryEntryRepository;

    private VoiceCommitService commitService;

    @BeforeEach
    void setUp() {
        commitService = new VoiceCommitService(
                habitService,
                foodLogRepository,
                transactionRepository,
                budgetLimitRepository,
                budgetAlertService,
                diaryEntryRepository
        );
    }

    @Test
    void commitAllPersistsAcrossAllFourTabsAndReportsSkippedLockedHabits() {
        LocalDate day = LocalDate.of(2026, 12, 19);

        when(habitService.logIfUnlogged("workout", day, true)).thenReturn(true);
        when(habitService.logIfUnlogged("walk", day, true)).thenReturn(false);
        when(budgetLimitRepository.findByCategoryIgnoreCase("dining"))
                .thenReturn(Optional.of(new BudgetLimit("Dining", new BigDecimal("250.00"), 80)));
        when(transactionRepository.save(any(ExpenseTransaction.class)))
                .thenAnswer(inv -> inv.getArgument(0));
        when(budgetAlertService.evaluateCategoryMonth("Dining", YearMonth.of(2026, 12)))
                .thenReturn(List.of(new BudgetAlertDto(
                        1L, "Dining", "2026-12", AlertThresholdType.WARNING,
                        new BigDecimal("210.00"), new BigDecimal("250.00"), false, Instant.now()
                )));

        VoiceCommitRequest request = new VoiceCommitRequest(
                List.of(
                        new VoiceDraftHabitDto("workout", day, true),
                        new VoiceDraftHabitDto("walk", day, true)
                ),
                List.of(new VoiceDraftFoodDto(
                        day, LocalTime.of(13, 0), "Chicken Bowl", BigDecimal.ONE,
                        FoodUnit.BOWL, 560, FoodCategory.MEAL, true, null
                )),
                List.of(new VoiceDraftExpenseDto(
                        day, new BigDecimal("14.50"), "dining", "Chipotle", null
                )),
                List.of(new VoiceDraftDiaryDto(
                        day, LocalTime.of(18, 0), DiaryEntryType.WORKOUT, (short) 4, "Solid upper body session"
                ))
        );

        VoiceCommitResponse response = commitService.commitAll(request);

        assertEquals(1, response.habitsSaved());
        assertEquals(List.of("walk"), response.habitsSkipped());
        assertEquals(1, response.foodLogsSaved());
        assertEquals(1, response.expensesSaved());
        assertEquals(1, response.diaryEntriesSaved());
        assertEquals(1, response.triggeredAlerts().size());

        verify(foodLogRepository).save(any(FoodLog.class));
        verify(diaryEntryRepository).save(any(DiaryEntry.class));
    }
}
