import { httpClient } from '../../../shared/api/httpClient';
import type {
  BudgetAlertDto,
  BudgetMutationResponseDto,
  ExpensesMonthDashboardResponseDto,
  SaveBudgetLimitRequestDto,
  SaveTransactionRequestDto,
  TransactionMutationResponseDto,
} from '../types/expense.types';

export const expenseRepository = {
  getMonthDashboard(month?: string): Promise<ExpensesMonthDashboardResponseDto> {
    const query = month ? `?month=${encodeURIComponent(month)}` : '';
    return httpClient.get<ExpensesMonthDashboardResponseDto>(`/api/expenses/month${query}`);
  },

  createTransaction(payload: SaveTransactionRequestDto): Promise<TransactionMutationResponseDto> {
    return httpClient.post<TransactionMutationResponseDto>('/api/expenses/transactions', payload);
  },

  updateTransaction(
    id: number,
    payload: SaveTransactionRequestDto,
  ): Promise<TransactionMutationResponseDto> {
    return httpClient.put<TransactionMutationResponseDto>(
      `/api/expenses/transactions/${id}`,
      payload,
    );
  },

  deleteTransaction(id: number): Promise<void> {
    return httpClient.delete<void>(`/api/expenses/transactions/${id}`);
  },

  createBudget(payload: SaveBudgetLimitRequestDto): Promise<BudgetMutationResponseDto> {
    return httpClient.post<BudgetMutationResponseDto>('/api/expenses/budgets', payload);
  },

  updateBudget(
    id: number,
    payload: SaveBudgetLimitRequestDto,
  ): Promise<BudgetMutationResponseDto> {
    return httpClient.put<BudgetMutationResponseDto>(`/api/expenses/budgets/${id}`, payload);
  },

  deleteBudget(id: number): Promise<void> {
    return httpClient.delete<void>(`/api/expenses/budgets/${id}`);
  },

  acknowledgeAlert(id: number): Promise<BudgetAlertDto> {
    return httpClient.patch<BudgetAlertDto>(`/api/expenses/alerts/${id}/acknowledge`);
  },
};
