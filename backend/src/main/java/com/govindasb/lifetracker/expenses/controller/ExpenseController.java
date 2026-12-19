package com.govindasb.lifetracker.expenses.controller;

import com.govindasb.lifetracker.expenses.dto.BudgetAlertDto;
import com.govindasb.lifetracker.expenses.dto.BudgetMutationResponse;
import com.govindasb.lifetracker.expenses.dto.ExpensesMonthDashboardResponse;
import com.govindasb.lifetracker.expenses.dto.SaveBudgetLimitRequest;
import com.govindasb.lifetracker.expenses.dto.SaveTransactionRequest;
import com.govindasb.lifetracker.expenses.dto.TransactionMutationResponse;
import com.govindasb.lifetracker.expenses.service.ExpenseService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/expenses")
public class ExpenseController {

    private final ExpenseService expenseService;

    public ExpenseController(ExpenseService expenseService) {
        this.expenseService = expenseService;
    }

    @GetMapping("/month")
    public ExpensesMonthDashboardResponse monthOverview(
            @RequestParam(name = "month", required = false) String month
    ) {
        return expenseService.getMonthDashboard(month);
    }

    @PostMapping("/transactions")
    public ResponseEntity<TransactionMutationResponse> recordTransaction(
            @Valid @RequestBody SaveTransactionRequest body
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(expenseService.createTransaction(body));
    }

    @PutMapping("/transactions/{id}")
    public TransactionMutationResponse editTransaction(
            @PathVariable("id") Long id,
            @Valid @RequestBody SaveTransactionRequest body
    ) {
        return expenseService.updateTransaction(id, body);
    }

    @DeleteMapping("/transactions/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeTransaction(@PathVariable("id") Long id) {
        expenseService.deleteTransaction(id);
    }

    @PostMapping("/budgets")
    public ResponseEntity<BudgetMutationResponse> addBudget(
            @Valid @RequestBody SaveBudgetLimitRequest body
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(expenseService.createBudget(body));
    }

    @PutMapping("/budgets/{id}")
    public BudgetMutationResponse editBudget(
            @PathVariable("id") Long id,
            @Valid @RequestBody SaveBudgetLimitRequest body
    ) {
        return expenseService.updateBudget(id, body);
    }

    @DeleteMapping("/budgets/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeBudget(@PathVariable("id") Long id) {
        expenseService.deleteBudget(id);
    }

    @PatchMapping("/alerts/{id}/acknowledge")
    public BudgetAlertDto dismissAlert(@PathVariable("id") Long id) {
        return expenseService.acknowledgeAlert(id);
    }
}
