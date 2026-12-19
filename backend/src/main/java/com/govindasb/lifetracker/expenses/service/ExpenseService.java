package com.govindasb.lifetracker.expenses.service;

import com.govindasb.lifetracker.common.exception.ConflictException;
import com.govindasb.lifetracker.common.exception.ResourceNotFoundException;
import com.govindasb.lifetracker.expenses.dto.BudgetAlertDto;
import com.govindasb.lifetracker.expenses.dto.BudgetLimitDto;
import com.govindasb.lifetracker.expenses.dto.BudgetMutationResponse;
import com.govindasb.lifetracker.expenses.dto.CategoryBudgetProgressDto;
import com.govindasb.lifetracker.expenses.dto.ExpenseTransactionDto;
import com.govindasb.lifetracker.expenses.dto.ExpensesMonthDashboardResponse;
import com.govindasb.lifetracker.expenses.dto.SaveBudgetLimitRequest;
import com.govindasb.lifetracker.expenses.dto.SaveTransactionRequest;
import com.govindasb.lifetracker.expenses.dto.TransactionMutationResponse;
import com.govindasb.lifetracker.expenses.entity.BudgetAlert;
import com.govindasb.lifetracker.expenses.entity.BudgetLimit;
import com.govindasb.lifetracker.expenses.entity.ExpenseTransaction;
import com.govindasb.lifetracker.expenses.entity.TransactionSource;
import com.govindasb.lifetracker.expenses.repository.BudgetAlertRepository;
import com.govindasb.lifetracker.expenses.repository.BudgetLimitRepository;
import com.govindasb.lifetracker.expenses.repository.ExpenseTransactionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.YearMonth;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class ExpenseService {

    private final BudgetLimitRepository budgetLimitRepository;
    private final ExpenseTransactionRepository transactionRepository;
    private final BudgetAlertRepository budgetAlertRepository;
    private final BudgetAlertService budgetAlertService;

    public ExpenseService(
            BudgetLimitRepository budgetLimitRepository,
            ExpenseTransactionRepository transactionRepository,
            BudgetAlertRepository budgetAlertRepository,
            BudgetAlertService budgetAlertService
    ) {
        this.budgetLimitRepository = budgetLimitRepository;
        this.transactionRepository = transactionRepository;
        this.budgetAlertRepository = budgetAlertRepository;
        this.budgetAlertService = budgetAlertService;
    }

    @Transactional(readOnly = true)
    public ExpensesMonthDashboardResponse getMonthDashboard(String requestedMonth) {
        YearMonth month = parseYearMonth(requestedMonth);
        List<BudgetLimit> budgets = budgetLimitRepository.findByActiveTrueOrderByCategoryAsc();
        List<ExpenseTransaction> transactions = transactionRepository.findByTxDateBetweenOrderByTxDateDescIdDesc(
                month.atDay(1),
                month.atEndOfMonth()
        );
        List<BudgetAlertDto> activeAlerts = budgetAlertRepository
                .findByBillingMonthAndAcknowledgedFalseOrderByCreatedAtDesc(month.toString())
                .stream()
                .map(budgetAlertService::toDto)
                .toList();

        Map<String, BigDecimal> spentByCategoryKey = new HashMap<>();
        Map<String, Integer> countByCategoryKey = new HashMap<>();
        Map<String, String> originalNameByKey = new HashMap<>();
        BigDecimal totalSpent = BigDecimal.ZERO;

        for (ExpenseTransaction tx : transactions) {
            totalSpent = totalSpent.add(tx.getAmount());
            String key = normalizeKey(tx.getCategory());
            spentByCategoryKey.merge(key, tx.getAmount(), BigDecimal::add);
            countByCategoryKey.merge(key, 1, Integer::sum);
            originalNameByKey.putIfAbsent(key, tx.getCategory());
        }

        List<CategoryBudgetProgressDto> categories = new ArrayList<>();
        BigDecimal totalBudgeted = BigDecimal.ZERO;
        Map<String, Boolean> seenBudgetKeys = new HashMap<>();

        for (BudgetLimit budget : budgets) {
            String key = normalizeKey(budget.getCategory());
            seenBudgetKeys.put(key, true);
            BigDecimal limit = budget.getMonthlyLimit();
            totalBudgeted = totalBudgeted.add(limit);

            BigDecimal spent = spentByCategoryKey.getOrDefault(key, BigDecimal.ZERO);
            BigDecimal remaining = limit.subtract(spent);
            int pct = computePercent(spent, limit);
            String status = resolveStatus(spent, limit, budget.getWarningThresholdPct());
            int count = countByCategoryKey.getOrDefault(key, 0);

            categories.add(new CategoryBudgetProgressDto(
                    budget.getId(),
                    budget.getCategory(),
                    limit,
                    budget.getWarningThresholdPct(),
                    spent,
                    remaining,
                    pct,
                    status,
                    count
            ));
        }

        // Include any unbudgeted categories that have transactions in this month
        for (Map.Entry<String, BigDecimal> entry : spentByCategoryKey.entrySet()) {
            if (!seenBudgetKeys.containsKey(entry.getKey())) {
                categories.add(new CategoryBudgetProgressDto(
                        null,
                        originalNameByKey.get(entry.getKey()),
                        null,
                        80,
                        entry.getValue(),
                        null,
                        0,
                        "UNBUDGETED",
                        countByCategoryKey.getOrDefault(entry.getKey(), 0)
                ));
            }
        }

        categories.sort(Comparator.comparing(CategoryBudgetProgressDto::category, String.CASE_INSENSITIVE_ORDER));

        BigDecimal remainingBudget = totalBudgeted.subtract(totalSpent);
        int overallPct = computePercent(totalSpent, totalBudgeted);

        List<ExpenseTransactionDto> txDtos = transactions.stream().map(this::toTransactionDto).toList();

        return new ExpensesMonthDashboardResponse(
                month.toString(),
                totalSpent,
                totalBudgeted,
                remainingBudget,
                overallPct,
                transactions.size(),
                categories,
                activeAlerts,
                txDtos
        );
    }

    @Transactional
    public TransactionMutationResponse createTransaction(SaveTransactionRequest request) {
        String resolvedCategory = resolveCanonicalCategory(request.category());
        ExpenseTransaction saved = transactionRepository.save(new ExpenseTransaction(
                request.txDate(),
                request.amount(),
                resolvedCategory,
                request.merchant().trim(),
                normalizeNotes(request.notes()),
                TransactionSource.MANUAL
        ));

        List<BudgetAlertDto> triggered = budgetAlertService.evaluateCategoryMonth(
                saved.getCategory(),
                YearMonth.from(saved.getTxDate())
        );

        return new TransactionMutationResponse(toTransactionDto(saved), triggered);
    }

    @Transactional
    public TransactionMutationResponse updateTransaction(Long id, SaveTransactionRequest request) {
        ExpenseTransaction existing = transactionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("TRANSACTION_NOT_FOUND", "Transaction #" + id + " was not found"));

        String previousCategory = existing.getCategory();
        YearMonth previousMonth = YearMonth.from(existing.getTxDate());

        String resolvedCategory = resolveCanonicalCategory(request.category());
        existing.setTxDate(request.txDate());
        existing.setAmount(request.amount());
        existing.setCategory(resolvedCategory);
        existing.setMerchant(request.merchant().trim());
        existing.setNotes(normalizeNotes(request.notes()));

        ExpenseTransaction saved = transactionRepository.save(existing);

        YearMonth newMonth = YearMonth.from(saved.getTxDate());
        if (!previousCategory.equalsIgnoreCase(saved.getCategory()) || !previousMonth.equals(newMonth)) {
            budgetAlertService.evaluateCategoryMonth(previousCategory, previousMonth);
        }
        List<BudgetAlertDto> triggered = budgetAlertService.evaluateCategoryMonth(saved.getCategory(), newMonth);

        return new TransactionMutationResponse(toTransactionDto(saved), triggered);
    }

    @Transactional
    public void deleteTransaction(Long id) {
        ExpenseTransaction existing = transactionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("TRANSACTION_NOT_FOUND", "Transaction #" + id + " was not found"));
        String category = existing.getCategory();
        YearMonth month = YearMonth.from(existing.getTxDate());

        transactionRepository.delete(existing);
        transactionRepository.flush();
        budgetAlertService.evaluateCategoryMonth(category, month);
    }

    @Transactional
    public BudgetMutationResponse createBudget(SaveBudgetLimitRequest request) {
        String trimmedCategory = request.category().trim();
        if (budgetLimitRepository.existsByCategoryIgnoreCase(trimmedCategory)) {
            throw new ConflictException(
                    "BUDGET_CATEGORY_EXISTS",
                    "A budget for '" + trimmedCategory + "' already exists."
            );
        }

        BudgetLimit saved = budgetLimitRepository.save(new BudgetLimit(
                trimmedCategory,
                request.monthlyLimit(),
                request.warningThresholdPct()
        ));

        List<BudgetAlertDto> triggered = budgetAlertService.evaluateCategoryMonth(
                saved.getCategory(),
                YearMonth.now()
        );
        return new BudgetMutationResponse(toBudgetDto(saved), triggered);
    }

    @Transactional
    public BudgetMutationResponse updateBudget(Long id, SaveBudgetLimitRequest request) {
        BudgetLimit existing = budgetLimitRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("BUDGET_NOT_FOUND", "Budget #" + id + " was not found"));

        String newCategory = request.category().trim();
        budgetLimitRepository.findByCategoryIgnoreCase(newCategory)
                .filter(other -> !other.getId().equals(id))
                .ifPresent(other -> {
                    throw new ConflictException(
                            "BUDGET_CATEGORY_EXISTS",
                            "A budget for '" + newCategory + "' already exists."
                    );
                });

        existing.setCategory(newCategory);
        existing.setMonthlyLimit(request.monthlyLimit());
        existing.setWarningThresholdPct(request.warningThresholdPct());

        BudgetLimit saved = budgetLimitRepository.save(existing);
        List<BudgetAlertDto> triggered = budgetAlertService.evaluateCategoryMonth(
                saved.getCategory(),
                YearMonth.now()
        );
        return new BudgetMutationResponse(toBudgetDto(saved), triggered);
    }

    @Transactional
    public void deleteBudget(Long id) {
        BudgetLimit existing = budgetLimitRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("BUDGET_NOT_FOUND", "Budget #" + id + " was not found"));
        String category = existing.getCategory();
        budgetLimitRepository.delete(existing);
        budgetLimitRepository.flush();
        budgetAlertService.evaluateCategoryMonth(category, YearMonth.now());
    }

    @Transactional
    public BudgetAlertDto acknowledgeAlert(Long id) {
        BudgetAlert alert = budgetAlertRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("ALERT_NOT_FOUND", "Budget alert #" + id + " was not found"));
        alert.setAcknowledged(true);
        return budgetAlertService.toDto(budgetAlertRepository.save(alert));
    }

    private String resolveCanonicalCategory(String input) {
        String trimmed = input.trim();
        return budgetLimitRepository.findByCategoryIgnoreCase(trimmed)
                .map(BudgetLimit::getCategory)
                .orElse(trimmed);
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

    private String normalizeKey(String category) {
        return category.trim().toLowerCase(Locale.ROOT);
    }

    private String normalizeNotes(String notes) {
        if (notes == null) {
            return null;
        }
        String trimmed = notes.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private int computePercent(BigDecimal spent, BigDecimal limit) {
        if (limit == null || limit.compareTo(BigDecimal.ZERO) <= 0) {
            return 0;
        }
        return spent.multiply(BigDecimal.valueOf(100))
                .divide(limit, 0, RoundingMode.HALF_UP)
                .intValue();
    }

    private String resolveStatus(BigDecimal spent, BigDecimal limit, int warningPct) {
        if (spent.compareTo(limit) >= 0) {
            return "EXCEEDED";
        }
        BigDecimal warningCutoff = limit
                .multiply(BigDecimal.valueOf(warningPct))
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        if (spent.compareTo(warningCutoff) >= 0) {
            return "WARNING";
        }
        return "OK";
    }

    private ExpenseTransactionDto toTransactionDto(ExpenseTransaction tx) {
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

    private BudgetLimitDto toBudgetDto(BudgetLimit budget) {
        return new BudgetLimitDto(
                budget.getId(),
                budget.getCategory(),
                budget.getMonthlyLimit(),
                budget.getWarningThresholdPct(),
                budget.isActive()
        );
    }
}
