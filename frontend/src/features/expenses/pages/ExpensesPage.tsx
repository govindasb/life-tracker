import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import { BudgetAlertBanner } from '../components/BudgetAlertBanner';
import { BudgetFormModal } from '../components/BudgetFormModal';
import { CategoryBudgetsGrid } from '../components/CategoryBudgetsGrid';
import { ExpensesMonthHeader } from '../components/ExpensesMonthHeader';
import { ExpensesSummaryStrip } from '../components/ExpensesSummaryStrip';
import { TransactionFormModal } from '../components/TransactionFormModal';
import { TransactionsTable } from '../components/TransactionsTable';
import { expenseService } from '../services/expenseService';
import {
  fireDesktopBudgetAlerts,
  getCurrentBillingMonth,
  supportsDesktopNotifications,
} from '../shared/expenseFormatters';
import type {
  BudgetFormValues,
  CategoryBudgetProgressDto,
  ExpensesMonthDashboardResponseDto,
  ExpenseTransactionDto,
  TransactionFormValues,
} from '../types/expense.types';

export function ExpensesPage() {
  const [billingMonth, setBillingMonth] = useState<string>(() => getCurrentBillingMonth());
  const [dashboard, setDashboard] = useState<ExpensesMonthDashboardResponseDto | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [txModalOpen, setTxModalOpen] = useState<boolean>(false);
  const [editingTx, setEditingTx] = useState<ExpenseTransactionDto | null>(null);
  const [deletingTxId, setDeletingTxId] = useState<number | null>(null);

  const [budgetModalOpen, setBudgetModalOpen] = useState<boolean>(false);
  const [editingBudget, setEditingBudget] = useState<CategoryBudgetProgressDto | null>(null);
  const [prefillBudgetCategory, setPrefillBudgetCategory] = useState<string | undefined>(undefined);
  const [deletingBudgetId, setDeletingBudgetId] = useState<number | null>(null);

  const [acknowledgingAlertId, setAcknowledgingAlertId] = useState<number | null>(null);
  const [notificationPermission, setNotificationPermission] = useState<
    NotificationPermission | 'unsupported'
  >(() => (supportsDesktopNotifications() ? Notification.permission : 'unsupported'));

  const fetchDashboard = useCallback(async (month: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await expenseService.loadMonthDashboard(month);
      setDashboard(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load expenses.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchDashboard(billingMonth);
  }, [billingMonth, fetchDashboard]);

  const handleRequestNotifications = async () => {
    if (!supportsDesktopNotifications()) return;
    const permission = await Notification.requestPermission();
    setNotificationPermission(permission);
    if (permission === 'granted') {
      new Notification('Life Tracker Budget Alerts Enabled', {
        body: 'You will be notified when any category crosses its warning or monthly limit.',
      });
    }
  };

  const handleToggleCategory = (category: string) => {
    setSelectedCategory((prev) =>
      prev && prev.toLowerCase() === category.toLowerCase() ? null : category,
    );
  };

  const handleSubmitTransaction = async (
    values: TransactionFormValues,
    editingId: number | null,
  ) => {
    const result =
      editingId !== null
        ? await expenseService.updateTransaction(editingId, values)
        : await expenseService.createTransaction(values);

    if (result.triggeredAlerts.length > 0) {
      fireDesktopBudgetAlerts(result.triggeredAlerts);
    }

    const txMonth = values.txDate.slice(0, 7);
    if (txMonth !== billingMonth) {
      setBillingMonth(txMonth);
    } else {
      await fetchDashboard(billingMonth);
    }
  };

  const handleDeleteTransaction = async (tx: ExpenseTransactionDto) => {
    setDeletingTxId(tx.id);
    setError(null);
    try {
      await expenseService.deleteTransaction(tx.id);
      await fetchDashboard(billingMonth);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete transaction.');
    } finally {
      setDeletingTxId(null);
    }
  };

  const handleSubmitBudget = async (values: BudgetFormValues, editingBudgetId: number | null) => {
    const result =
      editingBudgetId !== null
        ? await expenseService.updateBudget(editingBudgetId, values)
        : await expenseService.createBudget(values);

    if (result.triggeredAlerts.length > 0) {
      fireDesktopBudgetAlerts(result.triggeredAlerts);
    }
    await fetchDashboard(billingMonth);
  };

  const handleDeleteBudget = async (budgetId: number, category: string) => {
    setDeletingBudgetId(budgetId);
    setError(null);
    try {
      await expenseService.deleteBudget(budgetId);
      if (selectedCategory?.toLowerCase() === category.toLowerCase()) {
        setSelectedCategory(null);
      }
      await fetchDashboard(billingMonth);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete budget.');
    } finally {
      setDeletingBudgetId(null);
    }
  };

  const handleAcknowledgeAlert = async (alertId: number) => {
    setAcknowledgingAlertId(alertId);
    try {
      await expenseService.acknowledgeAlert(alertId);
      await fetchDashboard(billingMonth);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to dismiss alert.');
    } finally {
      setAcknowledgingAlertId(null);
    }
  };

  const availableCategories = dashboard
    ? dashboard.categories.map((c) => c.category)
    : ['Groceries', 'Dining', 'Transport', 'Other'];

  return (
    <div className="space-y-6">
      <ExpensesMonthHeader
        billingMonth={billingMonth}
        notificationPermission={notificationPermission}
        onChangeMonth={(next) => {
          setSelectedCategory(null);
          setBillingMonth(next);
        }}
        onRequestNotifications={handleRequestNotifications}
        onOpenAddBudget={() => {
          setEditingBudget(null);
          setPrefillBudgetCategory(undefined);
          setBudgetModalOpen(true);
        }}
        onOpenAddTransaction={() => {
          setEditingTx(null);
          setTxModalOpen(true);
        }}
      />

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading && !dashboard ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/50 py-16 text-sm text-slate-400">
          <Loader2 className="mr-2 h-4 w-4 animate-spin text-emerald-400" />
          Loading expenses &amp; budgets...
        </div>
      ) : dashboard ? (
        <>
          <BudgetAlertBanner
            alerts={dashboard.activeAlerts}
            acknowledgingId={acknowledgingAlertId}
            onAcknowledge={(id) => void handleAcknowledgeAlert(id)}
          />

          <ExpensesSummaryStrip
            totalSpent={dashboard.totalSpent}
            totalBudgeted={dashboard.totalBudgeted}
            remainingBudget={dashboard.remainingBudget}
            overallUtilizationPct={dashboard.overallUtilizationPct}
            transactionCount={dashboard.transactionCount}
          />

          <CategoryBudgetsGrid
            categories={dashboard.categories}
            selectedCategoryFilter={selectedCategory}
            deletingBudgetId={deletingBudgetId}
            onToggleCategoryFilter={handleToggleCategory}
            onEditBudget={(cat) => {
              setEditingBudget(cat);
              setPrefillBudgetCategory(undefined);
              setBudgetModalOpen(true);
            }}
            onDeleteBudget={(budgetId, category) => void handleDeleteBudget(budgetId, category)}
            onSetBudgetForCategory={(category) => {
              setEditingBudget(null);
              setPrefillBudgetCategory(category);
              setBudgetModalOpen(true);
            }}
          />

          <TransactionsTable
            transactions={dashboard.transactions}
            searchQuery={searchQuery}
            selectedCategory={selectedCategory}
            deletingId={deletingTxId}
            onChangeSearch={setSearchQuery}
            onClearCategoryFilter={() => setSelectedCategory(null)}
            onEdit={(tx) => {
              setEditingTx(tx);
              setTxModalOpen(true);
            }}
            onDelete={(tx) => void handleDeleteTransaction(tx)}
            onAddFirst={() => {
              setEditingTx(null);
              setTxModalOpen(true);
            }}
          />
        </>
      ) : null}

      {txModalOpen && (
        <TransactionFormModal
          billingMonth={billingMonth}
          availableCategories={availableCategories}
          editingTransaction={editingTx}
          onClose={() => setTxModalOpen(false)}
          onSubmit={handleSubmitTransaction}
        />
      )}

      {budgetModalOpen && (
        <BudgetFormModal
          editingBudget={editingBudget}
          prefillCategory={prefillBudgetCategory}
          onClose={() => setBudgetModalOpen(false)}
          onSubmit={handleSubmitBudget}
        />
      )}
    </div>
  );
}
