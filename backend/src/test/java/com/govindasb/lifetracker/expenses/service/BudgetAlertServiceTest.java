package com.govindasb.lifetracker.expenses.service;

import com.govindasb.lifetracker.expenses.dto.BudgetAlertDto;
import com.govindasb.lifetracker.expenses.entity.AlertThresholdType;
import com.govindasb.lifetracker.expenses.entity.BudgetAlert;
import com.govindasb.lifetracker.expenses.entity.BudgetLimit;
import com.govindasb.lifetracker.expenses.repository.BudgetAlertRepository;
import com.govindasb.lifetracker.expenses.repository.BudgetLimitRepository;
import com.govindasb.lifetracker.expenses.repository.ExpenseTransactionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.YearMonth;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class BudgetAlertServiceTest {

    @Mock
    private BudgetLimitRepository budgetLimitRepository;

    @Mock
    private ExpenseTransactionRepository transactionRepository;

    @Mock
    private BudgetAlertRepository budgetAlertRepository;

    private BudgetAlertService alertService;

    @BeforeEach
    void setUp() {
        alertService = new BudgetAlertService(budgetLimitRepository, transactionRepository, budgetAlertRepository);
    }

    @Test
    void firesWarningOnceWhenSpendReachesWarningThreshold() {
        YearMonth month = YearMonth.of(2026, 12);
        BudgetLimit diningLimit = new BudgetLimit("Dining", new BigDecimal("250.00"), 80);

        when(budgetLimitRepository.findByCategoryIgnoreCase("Dining")).thenReturn(Optional.of(diningLimit));
        when(transactionRepository.sumAmountByCategoryAndDateRange("Dining", month.atDay(1), month.atEndOfMonth()))
                .thenReturn(new BigDecimal("205.00"));
        when(budgetAlertRepository.findByCategoryIgnoreCaseAndBillingMonthAndThresholdType(
                "Dining", "2026-12", AlertThresholdType.WARNING))
                .thenReturn(Optional.empty());
        when(budgetAlertRepository.save(any(BudgetAlert.class)))
                .thenAnswer(inv -> inv.getArgument(0));

        List<BudgetAlertDto> triggered = alertService.evaluateCategoryMonth("Dining", month);

        assertEquals(1, triggered.size());
        assertEquals(AlertThresholdType.WARNING, triggered.get(0).thresholdType());
        assertEquals(0, new BigDecimal("205.00").compareTo(triggered.get(0).spentAmount()));
    }

    @Test
    void doesNotDuplicateExceededAlertWhenAlreadyTriggered() {
        YearMonth month = YearMonth.of(2026, 12);
        BudgetLimit diningLimit = new BudgetLimit("Dining", new BigDecimal("250.00"), 80);
        BudgetAlert existingExceeded = new BudgetAlert(
                "Dining", "2026-12", AlertThresholdType.EXCEEDED,
                new BigDecimal("260.00"), new BigDecimal("250.00")
        );

        when(budgetLimitRepository.findByCategoryIgnoreCase("Dining")).thenReturn(Optional.of(diningLimit));
        when(transactionRepository.sumAmountByCategoryAndDateRange("Dining", month.atDay(1), month.atEndOfMonth()))
                .thenReturn(new BigDecimal("290.00"));
        when(budgetAlertRepository.findByCategoryIgnoreCaseAndBillingMonthAndThresholdType(
                "Dining", "2026-12", AlertThresholdType.WARNING))
                .thenReturn(Optional.empty());
        when(budgetAlertRepository.findByCategoryIgnoreCaseAndBillingMonthAndThresholdType(
                "Dining", "2026-12", AlertThresholdType.EXCEEDED))
                .thenReturn(Optional.of(existingExceeded));
        when(budgetAlertRepository.save(any(BudgetAlert.class)))
                .thenAnswer(inv -> inv.getArgument(0));

        List<BudgetAlertDto> triggered = alertService.evaluateCategoryMonth("Dining", month);

        assertTrue(triggered.isEmpty());
        assertEquals(0, new BigDecimal("290.00").compareTo(existingExceeded.getSpentAmount()));
    }

    @Test
    void clearsAlertsWhenSpendDropsBelowWarning() {
        YearMonth month = YearMonth.of(2026, 12);
        BudgetLimit diningLimit = new BudgetLimit("Dining", new BigDecimal("250.00"), 80);

        when(budgetLimitRepository.findByCategoryIgnoreCase("Dining")).thenReturn(Optional.of(diningLimit));
        when(transactionRepository.sumAmountByCategoryAndDateRange("Dining", month.atDay(1), month.atEndOfMonth()))
                .thenReturn(new BigDecimal("120.00"));

        List<BudgetAlertDto> triggered = alertService.evaluateCategoryMonth("Dining", month);

        assertTrue(triggered.isEmpty());
        verify(budgetAlertRepository).deleteByCategoryIgnoreCaseAndBillingMonthAndThresholdType(
                eq("Dining"), eq("2026-12"), eq(AlertThresholdType.WARNING));
        verify(budgetAlertRepository).deleteByCategoryIgnoreCaseAndBillingMonthAndThresholdType(
                eq("Dining"), eq("2026-12"), eq(AlertThresholdType.EXCEEDED));
    }
}
