package com.govindasb.lifetracker.expenses.repository;

import com.govindasb.lifetracker.expenses.entity.BudgetLimit;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BudgetLimitRepository extends JpaRepository<BudgetLimit, Long> {

    List<BudgetLimit> findByActiveTrueOrderByCategoryAsc();

    Optional<BudgetLimit> findByCategoryIgnoreCase(String category);

    boolean existsByCategoryIgnoreCase(String category);
}
