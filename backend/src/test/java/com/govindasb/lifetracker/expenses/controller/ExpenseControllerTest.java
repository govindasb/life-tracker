package com.govindasb.lifetracker.expenses.controller;

import com.govindasb.lifetracker.expenses.dto.BudgetAlertDto;
import com.govindasb.lifetracker.expenses.dto.BudgetLimitDto;
import com.govindasb.lifetracker.expenses.dto.BudgetMutationResponse;
import com.govindasb.lifetracker.expenses.dto.CategoryBudgetProgressDto;
import com.govindasb.lifetracker.expenses.dto.ExpenseTransactionDto;
import com.govindasb.lifetracker.expenses.dto.ExpensesMonthDashboardResponse;
import com.govindasb.lifetracker.expenses.dto.TransactionMutationResponse;
import com.govindasb.lifetracker.expenses.entity.AlertThresholdType;
import com.govindasb.lifetracker.expenses.entity.TransactionSource;
import com.govindasb.lifetracker.expenses.service.ExpenseService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ExpenseController.class)
class ExpenseControllerTest {

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private ExpenseService expenseService;

    @Test
    void monthOverviewReturnsCategoriesAlertsAndTransactions() throws Exception {
        ExpensesMonthDashboardResponse overview = new ExpensesMonthDashboardResponse(
                "2026-12",
                new BigDecimal("210.00"),
                new BigDecimal("250.00"),
                new BigDecimal("40.00"),
                84,
                1,
                List.of(new CategoryBudgetProgressDto(
                        1L, "Dining", new BigDecimal("250.00"), 80,
                        new BigDecimal("210.00"), new BigDecimal("40.00"), 84, "WARNING", 1
                )),
                List.of(new BudgetAlertDto(
                        5L, "Dining", "2026-12", AlertThresholdType.WARNING,
                        new BigDecimal("210.00"), new BigDecimal("250.00"), false, Instant.now()
                )),
                List.of(new ExpenseTransactionDto(
                        9L, LocalDate.of(2026, 12, 17), new BigDecimal("210.00"),
                        "Dining", "Sushi Bar", null, TransactionSource.MANUAL
                ))
        );
        when(expenseService.getMonthDashboard("2026-12")).thenReturn(overview);

        mvc.perform(get("/api/expenses/month").param("month", "2026-12"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.billingMonth").value("2026-12"))
                .andExpect(jsonPath("$.categories[0].status").value("WARNING"))
                .andExpect(jsonPath("$.activeAlerts[0].thresholdType").value("WARNING"))
                .andExpect(jsonPath("$.transactions[0].merchant").value("Sushi Bar"));
    }

    @Test
    void createTransactionReturnsTriggeredAlerts() throws Exception {
        ExpenseTransactionDto tx = new ExpenseTransactionDto(
                10L, LocalDate.of(2026, 12, 17), new BigDecimal("65.50"),
                "Dining", "Taco Place", "Dinner", TransactionSource.MANUAL
        );
        BudgetAlertDto alert = new BudgetAlertDto(
                6L, "Dining", "2026-12", AlertThresholdType.EXCEEDED,
                new BigDecimal("275.50"), new BigDecimal("250.00"), false, Instant.now()
        );
        when(expenseService.createTransaction(any())).thenReturn(
                new TransactionMutationResponse(tx, List.of(alert))
        );

        mvc.perform(post("/api/expenses/transactions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "txDate": "2026-12-17",
                                  "amount": 65.50,
                                  "category": "Dining",
                                  "merchant": "Taco Place",
                                  "notes": "Dinner"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.transaction.id").value(10))
                .andExpect(jsonPath("$.triggeredAlerts[0].thresholdType").value("EXCEEDED"));
    }

    @Test
    void createBudgetAcknowledgeAlertAndDeleteWork() throws Exception {
        when(expenseService.createBudget(any())).thenReturn(
                new BudgetMutationResponse(
                        new BudgetLimitDto(12L, "Coffee", new BigDecimal("75.00"), 80, true),
                        List.of()
                )
        );
        when(expenseService.acknowledgeAlert(6L)).thenReturn(
                new BudgetAlertDto(
                        6L, "Dining", "2026-12", AlertThresholdType.EXCEEDED,
                        new BigDecimal("275.50"), new BigDecimal("250.00"), true, Instant.now()
                )
        );

        mvc.perform(post("/api/expenses/budgets")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "category": "Coffee",
                                  "monthlyLimit": 75.00,
                                  "warningThresholdPct": 80
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.budget.category").value("Coffee"));

        mvc.perform(patch("/api/expenses/alerts/6/acknowledge"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.acknowledged").value(true));

        mvc.perform(delete("/api/expenses/transactions/10"))
                .andExpect(status().isNoContent());

        verify(expenseService).deleteTransaction(eq(10L));
    }
}
