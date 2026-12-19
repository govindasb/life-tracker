package com.govindasb.lifetracker.expenses.service;

import com.govindasb.lifetracker.expenses.dto.BudgetAlertDto;
import com.govindasb.lifetracker.expenses.entity.AlertThresholdType;
import com.govindasb.lifetracker.expenses.entity.BudgetAlert;
import com.govindasb.lifetracker.expenses.entity.BudgetLimit;
import com.govindasb.lifetracker.expenses.repository.BudgetAlertRepository;
import com.govindasb.lifetracker.expenses.repository.BudgetLimitRepository;
import com.govindasb.lifetracker.expenses.repository.ExpenseTransactionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class BudgetAlertService {

    private final BudgetLimitRepository budgetLimitRepository;
    private final ExpenseTransactionRepository transactionRepository;
    private final BudgetAlertRepository budgetAlertRepository;

    public BudgetAlertService(
            BudgetLimitRepository budgetLimitRepository,
            ExpenseTransactionRepository transactionRepository,
            BudgetAlertRepository budgetAlertRepository
    ) {
        this.budgetLimitRepository = budgetLimitRepository;
        this.transactionRepository = transactionRepository;
        this.budgetAlertRepository = budgetAlertRepository;
    }

    @Transactional
    public List<BudgetAlertDto> evaluateCategoryMonth(String category, YearMonth month) {
        String billingMonth = month.toString();
        Optional<BudgetLimit> limitOpt = budgetLimitRepository.findByCategoryIgnoreCase(category)
                .filter(BudgetLimit::isActive);

        if (limitOpt.isEmpty()) {
            budgetAlertRepository.deleteByCategoryIgnoreCaseAndBillingMonthAndThresholdType(
                    category, billingMonth, AlertThresholdType.WARNING);
            budgetAlertRepository.deleteByCategoryIgnoreCaseAndBillingMonthAndThresholdType(
                    category, billingMonth, AlertThresholdType.EXCEEDED);
            return List.of();
        }

        BudgetLimit limit = limitOpt.get();
        String canonicalCategory = limit.getCategory();
        BigDecimal monthlyLimit = limit.getMonthlyLimit();
        BigDecimal spent = transactionRepository.sumAmountByCategoryAndDateRange(
                canonicalCategory,
                month.atDay(1),
                month.atEndOfMonth()
        );
        if (spent == null) {
            spent = BigDecimal.ZERO;
        }

        BigDecimal warningCutoff = monthlyLimit
                .multiply(BigDecimal.valueOf(limit.getWarningThresholdPct()))
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);

        List<BudgetAlertDto> newlyTriggered = new ArrayList<>();

        if (spent.compareTo(monthlyLimit) >= 0) {
            // Auto-acknowledge lower-severity WARNING so only EXCEEDED banner is prominent
            budgetAlertRepository
                    .findByCategoryIgnoreCaseAndBillingMonthAndThresholdType(
                            canonicalCategory, billingMonth, AlertThresholdType.WARNING)
                    .ifPresent(warningAlert -> {
                        if (!warningAlert.isAcknowledged()) {
                            warningAlert.setAcknowledged(true);
                            budgetAlertRepository.save(warningAlert);
                        }
                    });

            upsertAlert(canonicalCategory, billingMonth, AlertThresholdType.EXCEEDED, spent, monthlyLimit)
                    .ifPresent(newlyTriggered::add);
        } else if (spent.compareTo(warningCutoff) >= 0) {
            budgetAlertRepository.deleteByCategoryIgnoreCaseAndBillingMonthAndThresholdType(
                    canonicalCategory, billingMonth, AlertThresholdType.EXCEEDED);

            upsertAlert(canonicalCategory, billingMonth, AlertThresholdType.WARNING, spent, monthlyLimit)
                    .ifPresent(newlyTriggered::add);
        } else {
            budgetAlertRepository.deleteByCategoryIgnoreCaseAndBillingMonthAndThresholdType(
                    canonicalCategory, billingMonth, AlertThresholdType.WARNING);
            budgetAlertRepository.deleteByCategoryIgnoreCaseAndBillingMonthAndThresholdType(
                    canonicalCategory, billingMonth, AlertThresholdType.EXCEEDED);
        }

        return newlyTriggered;
    }

    private Optional<BudgetAlertDto> upsertAlert(
            String category,
            String billingMonth,
            AlertThresholdType thresholdType,
            BigDecimal spent,
            BigDecimal limitAmount
    ) {
        Optional<BudgetAlert> existing = budgetAlertRepository
                .findByCategoryIgnoreCaseAndBillingMonthAndThresholdType(category, billingMonth, thresholdType);

        if (existing.isPresent()) {
            BudgetAlert alert = existing.get();
            alert.setSpentAmount(spent);
            alert.setLimitAmount(limitAmount);
            budgetAlertRepository.save(alert);
            return Optional.empty();
        }

        BudgetAlert created = budgetAlertRepository.save(
                new BudgetAlert(category, billingMonth, thresholdType, spent, limitAmount)
        );
        return Optional.of(toDto(created));
    }

    public BudgetAlertDto toDto(BudgetAlert alert) {
        return new BudgetAlertDto(
                alert.getId(),
                alert.getCategory(),
                alert.getBillingMonth(),
                alert.getThresholdType(),
                alert.getSpentAmount(),
                alert.getLimitAmount(),
                alert.isAcknowledged(),
                alert.getCreatedAt()
        );
    }
}
