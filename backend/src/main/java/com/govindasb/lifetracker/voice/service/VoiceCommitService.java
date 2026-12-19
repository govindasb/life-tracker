package com.govindasb.lifetracker.voice.service;

import com.govindasb.lifetracker.diary.entity.DiaryEntry;
import com.govindasb.lifetracker.diary.entity.DiaryEntrySource;
import com.govindasb.lifetracker.diary.repository.DiaryEntryRepository;
import com.govindasb.lifetracker.expenses.dto.BudgetAlertDto;
import com.govindasb.lifetracker.expenses.entity.BudgetLimit;
import com.govindasb.lifetracker.expenses.entity.ExpenseTransaction;
import com.govindasb.lifetracker.expenses.entity.TransactionSource;
import com.govindasb.lifetracker.expenses.repository.BudgetLimitRepository;
import com.govindasb.lifetracker.expenses.repository.ExpenseTransactionRepository;
import com.govindasb.lifetracker.expenses.service.BudgetAlertService;
import com.govindasb.lifetracker.food.entity.CalorieSource;
import com.govindasb.lifetracker.food.entity.FoodLog;
import com.govindasb.lifetracker.food.entity.FoodLogSource;
import com.govindasb.lifetracker.food.entity.FoodUnit;
import com.govindasb.lifetracker.food.repository.FoodLogRepository;
import com.govindasb.lifetracker.habits.service.HabitService;
import com.govindasb.lifetracker.voice.dto.VoiceCommitRequest;
import com.govindasb.lifetracker.voice.dto.VoiceCommitResponse;
import com.govindasb.lifetracker.voice.dto.VoiceDraftDiaryDto;
import com.govindasb.lifetracker.voice.dto.VoiceDraftExpenseDto;
import com.govindasb.lifetracker.voice.dto.VoiceDraftFoodDto;
import com.govindasb.lifetracker.voice.dto.VoiceDraftHabitDto;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.RoundingMode;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;

@Service
public class VoiceCommitService {

    private final HabitService habitService;
    private final FoodLogRepository foodLogRepository;
    private final ExpenseTransactionRepository transactionRepository;
    private final BudgetLimitRepository budgetLimitRepository;
    private final BudgetAlertService budgetAlertService;
    private final DiaryEntryRepository diaryEntryRepository;

    public VoiceCommitService(
            HabitService habitService,
            FoodLogRepository foodLogRepository,
            ExpenseTransactionRepository transactionRepository,
            BudgetLimitRepository budgetLimitRepository,
            BudgetAlertService budgetAlertService,
            DiaryEntryRepository diaryEntryRepository
    ) {
        this.habitService = habitService;
        this.foodLogRepository = foodLogRepository;
        this.transactionRepository = transactionRepository;
        this.budgetLimitRepository = budgetLimitRepository;
        this.budgetAlertService = budgetAlertService;
        this.diaryEntryRepository = diaryEntryRepository;
    }

    @Transactional
    public VoiceCommitResponse commitAll(VoiceCommitRequest request) {
        List<VoiceDraftHabitDto> habits = request.habits() != null ? request.habits() : List.of();
        List<VoiceDraftFoodDto> foodLogs = request.foodLogs() != null ? request.foodLogs() : List.of();
        List<VoiceDraftExpenseDto> expenses = request.expenses() != null ? request.expenses() : List.of();
        List<VoiceDraftDiaryDto> diaryEntries = request.diaryEntries() != null ? request.diaryEntries() : List.of();

        if (habits.isEmpty() && foodLogs.isEmpty() && expenses.isEmpty() && diaryEntries.isEmpty()) {
            throw new IllegalArgumentException("At least one item is required to save.");
        }

        int habitsSaved = 0;
        List<String> habitsSkipped = new ArrayList<>();
        for (VoiceDraftHabitDto habit : habits) {
            boolean saved = habitService.logIfUnlogged(habit.habitKey(), habit.logDate(), habit.completed());
            if (saved) {
                habitsSaved++;
            } else {
                habitsSkipped.add(habit.habitKey());
            }
        }

        int foodSaved = 0;
        for (VoiceDraftFoodDto food : foodLogs) {
            Integer kcal = food.estimatedCalories();
            CalorieSource source = CalorieSource.NONE;
            if (kcal != null) {
                source = CalorieSource.AI_ESTIMATE;
            } else if (food.unit() == FoodUnit.KCAL) {
                kcal = food.quantity().setScale(0, RoundingMode.HALF_UP).intValue();
                source = CalorieSource.MANUAL;
            }

            foodLogRepository.save(new FoodLog(
                    food.consumedDate(),
                    food.consumedTime(),
                    food.foodName().trim(),
                    food.quantity(),
                    food.unit(),
                    kcal,
                    source,
                    food.category(),
                    food.ateOut(),
                    normalize(food.notes()),
                    FoodLogSource.VOICE
            ));
            foodSaved++;
        }

        int expensesSaved = 0;
        List<BudgetAlertDto> triggeredAlerts = new ArrayList<>();
        for (VoiceDraftExpenseDto exp : expenses) {
            String canonicalCategory = budgetLimitRepository.findByCategoryIgnoreCase(exp.category().trim())
                    .map(BudgetLimit::getCategory)
                    .orElse(exp.category().trim());

            ExpenseTransaction savedTx = transactionRepository.save(new ExpenseTransaction(
                    exp.txDate(),
                    exp.amount(),
                    canonicalCategory,
                    exp.merchant().trim(),
                    normalize(exp.notes()),
                    TransactionSource.VOICE
            ));
            expensesSaved++;

            triggeredAlerts.addAll(
                    budgetAlertService.evaluateCategoryMonth(savedTx.getCategory(), YearMonth.from(savedTx.getTxDate()))
            );
        }

        int diarySaved = 0;
        for (VoiceDraftDiaryDto diary : diaryEntries) {
            String content = normalize(diary.content());
            if (content == null && diary.moodScore() == null) {
                continue;
            }
            diaryEntryRepository.save(new DiaryEntry(
                    diary.logDate(),
                    diary.entryTime(),
                    diary.entryType(),
                    diary.moodScore(),
                    content,
                    DiaryEntrySource.VOICE
            ));
            diarySaved++;
        }

        return new VoiceCommitResponse(
                habitsSaved,
                habitsSkipped,
                foodSaved,
                expensesSaved,
                diarySaved,
                triggeredAlerts
        );
    }

    private String normalize(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
