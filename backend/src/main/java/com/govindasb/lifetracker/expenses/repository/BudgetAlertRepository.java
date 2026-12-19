package com.govindasb.lifetracker.expenses.repository;

import com.govindasb.lifetracker.expenses.entity.AlertThresholdType;
import com.govindasb.lifetracker.expenses.entity.BudgetAlert;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BudgetAlertRepository extends JpaRepository<BudgetAlert, Long> {

    List<BudgetAlert> findByBillingMonthAndAcknowledgedFalseOrderByCreatedAtDesc(String billingMonth);

    Optional<BudgetAlert> findByCategoryIgnoreCaseAndBillingMonthAndThresholdType(
            String category,
            String billingMonth,
            AlertThresholdType thresholdType
    );

    void deleteByCategoryIgnoreCaseAndBillingMonthAndThresholdType(
            String category,
            String billingMonth,
            AlertThresholdType thresholdType
    );
}
