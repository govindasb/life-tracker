package com.govindasb.lifetracker.expenses.dto;

import com.govindasb.lifetracker.expenses.entity.TransactionSource;

import java.math.BigDecimal;
import java.time.LocalDate;

public record ExpenseTransactionDto(
        Long id,
        LocalDate txDate,
        BigDecimal amount,
        String category,
        String merchant,
        String notes,
        TransactionSource source
) {
}
