import { expenseRepository } from '../repositories/expenseRepository';
import type {
  BudgetAlertDto,
  BudgetFormValues,
  BudgetMutationResponseDto,
  ExpensesMonthDashboardResponseDto,
  TransactionFormValues,
  TransactionMutationResponseDto,
} from '../types/expense.types';
import {
  toSaveBudgetPayload,
  toSaveTransactionPayload,
  validateBudgetForm,
  validateTransactionForm,
} from '../validators/expenseValidator';

export const expenseService = {
  async loadMonthDashboard(month?: string): Promise<ExpensesMonthDashboardResponseDto> {
    return expenseRepository.getMonthDashboard(month);
  },

  async createTransaction(values: TransactionFormValues): Promise<TransactionMutationResponseDto> {
    const validation = validateTransactionForm(values);
    if (!validation.valid) {
      throw new Error(Object.values(validation.errors)[0] ?? 'Invalid transaction.');
    }
    return expenseRepository.createTransaction(toSaveTransactionPayload(values));
  },

  async updateTransaction(
    id: number,
    values: TransactionFormValues,
  ): Promise<TransactionMutationResponseDto> {
    const validation = validateTransactionForm(values);
    if (!validation.valid) {
      throw new Error(Object.values(validation.errors)[0] ?? 'Invalid transaction.');
    }
    return expenseRepository.updateTransaction(id, toSaveTransactionPayload(values));
  },

  async deleteTransaction(id: number): Promise<void> {
    return expenseRepository.deleteTransaction(id);
  },

  async createBudget(values: BudgetFormValues): Promise<BudgetMutationResponseDto> {
    const validation = validateBudgetForm(values);
    if (!validation.valid) {
      throw new Error(Object.values(validation.errors)[0] ?? 'Invalid budget.');
    }
    return expenseRepository.createBudget(toSaveBudgetPayload(values));
  },

  async updateBudget(id: number, values: BudgetFormValues): Promise<BudgetMutationResponseDto> {
    const validation = validateBudgetForm(values);
    if (!validation.valid) {
      throw new Error(Object.values(validation.errors)[0] ?? 'Invalid budget.');
    }
    return expenseRepository.updateBudget(id, toSaveBudgetPayload(values));
  },

  async deleteBudget(id: number): Promise<void> {
    return expenseRepository.deleteBudget(id);
  },

  async acknowledgeAlert(id: number): Promise<BudgetAlertDto> {
    return expenseRepository.acknowledgeAlert(id);
  },
};
