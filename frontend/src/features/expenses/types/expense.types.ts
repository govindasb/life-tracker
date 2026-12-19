export type TransactionSource = 'MANUAL' | 'VOICE';

export type AlertThresholdType = 'WARNING' | 'EXCEEDED';

export type BudgetProgressStatus = 'OK' | 'WARNING' | 'EXCEEDED' | 'UNBUDGETED';

export interface BudgetLimitDto {
  id: number;
  category: string;
  monthlyLimit: number;
  warningThresholdPct: number;
  active: boolean;
}

export interface CategoryBudgetProgressDto {
  budgetId: number | null;
  category: string;
  monthlyLimit: number | null;
  warningThresholdPct: number;
  spentAmount: number;
  remainingAmount: number | null;
  utilizationPct: number;
  status: BudgetProgressStatus;
  transactionCount: number;
}

export interface ExpenseTransactionDto {
  id: number;
  txDate: string;
  amount: number;
  category: string;
  merchant: string;
  notes: string | null;
  source: TransactionSource;
}

export interface BudgetAlertDto {
  id: number;
  category: string;
  billingMonth: string;
  thresholdType: AlertThresholdType;
  spentAmount: number;
  limitAmount: number;
  acknowledged: boolean;
  createdAt: string;
}

export interface ExpensesMonthDashboardResponseDto {
  billingMonth: string;
  totalSpent: number;
  totalBudgeted: number;
  remainingBudget: number;
  overallUtilizationPct: number;
  transactionCount: number;
  categories: CategoryBudgetProgressDto[];
  activeAlerts: BudgetAlertDto[];
  transactions: ExpenseTransactionDto[];
}

export interface SaveTransactionRequestDto {
  txDate: string;
  amount: number;
  category: string;
  merchant: string;
  notes: string | null;
}

export interface TransactionMutationResponseDto {
  transaction: ExpenseTransactionDto;
  triggeredAlerts: BudgetAlertDto[];
}

export interface SaveBudgetLimitRequestDto {
  category: string;
  monthlyLimit: number;
  warningThresholdPct: number;
}

export interface BudgetMutationResponseDto {
  budget: BudgetLimitDto;
  triggeredAlerts: BudgetAlertDto[];
}

export interface TransactionFormValues {
  txDate: string;
  amount: string;
  category: string;
  merchant: string;
  notes: string;
}

export interface BudgetFormValues {
  category: string;
  monthlyLimit: string;
  warningThresholdPct: string;
}
