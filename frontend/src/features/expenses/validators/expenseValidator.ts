import type {
  BudgetFormValues,
  SaveBudgetLimitRequestDto,
  SaveTransactionRequestDto,
  TransactionFormValues,
} from '../types/expense.types';

export interface ExpenseValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateTransactionForm(values: TransactionFormValues): ExpenseValidationResult {
  const errors: Record<string, string> = {};

  if (!values.txDate.trim()) {
    errors.txDate = 'Date is required.';
  }

  const parsedAmount = Number(values.amount);
  if (!values.amount.trim() || Number.isNaN(parsedAmount) || parsedAmount <= 0) {
    errors.amount = 'Enter an amount greater than 0.';
  } else if (Math.round(parsedAmount * 100) !== parsedAmount * 100 && values.amount.includes('.') && values.amount.split('.')[1].length > 2) {
    errors.amount = 'Amount can have at most 2 decimal places.';
  }

  const trimmedCat = values.category.trim();
  if (!trimmedCat) {
    errors.category = 'Category is required.';
  } else if (trimmedCat.length > 64) {
    errors.category = 'Category must be 64 characters or fewer.';
  }

  const trimmedMerchant = values.merchant.trim();
  if (!trimmedMerchant) {
    errors.merchant = 'Merchant or description is required.';
  } else if (trimmedMerchant.length > 120) {
    errors.merchant = 'Merchant must be 120 characters or fewer.';
  }

  if (values.notes.trim().length > 1000) {
    errors.notes = 'Notes must be 1000 characters or fewer.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function toSaveTransactionPayload(values: TransactionFormValues): SaveTransactionRequestDto {
  return {
    txDate: values.txDate,
    amount: Number(Number(values.amount).toFixed(2)),
    category: values.category.trim(),
    merchant: values.merchant.trim(),
    notes: values.notes.trim() || null,
  };
}

export function validateBudgetForm(values: BudgetFormValues): ExpenseValidationResult {
  const errors: Record<string, string> = {};

  const trimmedCat = values.category.trim();
  if (!trimmedCat) {
    errors.category = 'Category name is required.';
  } else if (trimmedCat.length > 64) {
    errors.category = 'Category must be 64 characters or fewer.';
  }

  const parsedLimit = Number(values.monthlyLimit);
  if (!values.monthlyLimit.trim() || Number.isNaN(parsedLimit) || parsedLimit <= 0) {
    errors.monthlyLimit = 'Enter a monthly limit greater than 0.';
  }

  const parsedWarn = Number(values.warningThresholdPct);
  if (
    !values.warningThresholdPct.trim() ||
    Number.isNaN(parsedWarn) ||
    !Number.isInteger(parsedWarn) ||
    parsedWarn < 1 ||
    parsedWarn > 100
  ) {
    errors.warningThresholdPct = 'Warning threshold must be a whole number from 1 to 100.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function toSaveBudgetPayload(values: BudgetFormValues): SaveBudgetLimitRequestDto {
  return {
    category: values.category.trim(),
    monthlyLimit: Number(Number(values.monthlyLimit).toFixed(2)),
    warningThresholdPct: Number.parseInt(values.warningThresholdPct, 10),
  };
}
