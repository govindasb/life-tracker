package com.govindasb.lifetracker.expenses.repository;

import com.govindasb.lifetracker.expenses.entity.ExpenseTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface ExpenseTransactionRepository extends JpaRepository<ExpenseTransaction, Long> {

    List<ExpenseTransaction> findByTxDateBetweenOrderByTxDateDescIdDesc(LocalDate startDate, LocalDate endDate);

    List<ExpenseTransaction> findByTxDateOrderByIdDesc(LocalDate txDate);

    @Query("""
            SELECT COALESCE(SUM(t.amount), 0)
            FROM ExpenseTransaction t
            WHERE LOWER(t.category) = LOWER(:category)
              AND t.txDate BETWEEN :startDate AND :endDate
            """)
    BigDecimal sumAmountByCategoryAndDateRange(
            @Param("category") String category,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );
}
