import { Pencil, Receipt, Search, Trash2 } from 'lucide-react';
import { Card } from '../../../shared/components/Card';
import { formatCurrency, formatTxDateFriendly } from '../shared/expenseFormatters';
import type { ExpenseTransactionDto } from '../types/expense.types';

interface TransactionsTableProps {
  transactions: ExpenseTransactionDto[];
  searchQuery: string;
  selectedCategory: string | null;
  deletingId: number | null;
  onChangeSearch: (query: string) => void;
  onClearCategoryFilter: () => void;
  onEdit: (tx: ExpenseTransactionDto) => void;
  onDelete: (tx: ExpenseTransactionDto) => void;
  onAddFirst: () => void;
}

export function TransactionsTable({
  transactions,
  searchQuery,
  selectedCategory,
  deletingId,
  onChangeSearch,
  onClearCategoryFilter,
  onEdit,
  onDelete,
  onAddFirst,
}: TransactionsTableProps) {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filtered = transactions.filter((tx) => {
    if (selectedCategory && tx.category.toLowerCase() !== selectedCategory.toLowerCase()) {
      return false;
    }
    if (!normalizedQuery) return true;
    return (
      tx.merchant.toLowerCase().includes(normalizedQuery) ||
      tx.category.toLowerCase().includes(normalizedQuery) ||
      (tx.notes?.toLowerCase().includes(normalizedQuery) ?? false)
    );
  });

  const filteredSum = filtered.reduce((acc, tx) => acc + tx.amount, 0);

  return (
    <Card className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold tracking-wider text-slate-200 uppercase">
              Transactions
            </h3>
            {selectedCategory && (
              <button
                type="button"
                onClick={onClearCategoryFilter}
                className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300 hover:bg-emerald-500/20"
              >
                {selectedCategory} ×
              </button>
            )}
          </div>
          <p className="text-xs text-slate-400">
            Showing {filtered.length} of {transactions.length} transactions • Total:{' '}
            <strong className="text-slate-200">{formatCurrency(filteredSum)}</strong>
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search merchant, category, notes..."
            value={searchQuery}
            onChange={(e) => onChangeSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 py-1.5 pr-3 pl-8 text-xs text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-slate-950/40 px-6 py-10 text-center">
          <Receipt className="h-8 w-8 text-slate-600" />
          <p className="mt-3 text-sm font-medium text-slate-300">
            {transactions.length === 0
              ? 'No expenses logged for this month'
              : 'No matching transactions found'}
          </p>
          <p className="mt-1 max-w-sm text-xs text-slate-500">
            {transactions.length === 0
              ? 'Record your expenses to track category limits and get alerted when budgets approach or cross their cap.'
              : 'Try clearing the search query or category filter.'}
          </p>
          {transactions.length === 0 && (
            <button
              type="button"
              onClick={onAddFirst}
              className="mt-4 rounded-xl bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30 transition hover:bg-emerald-500/25"
            >
              + Add your first expense
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                <th className="py-2.5 pr-3">Date</th>
                <th className="py-2.5 pr-3">Merchant</th>
                <th className="py-2.5 pr-3">Category</th>
                <th className="py-2.5 pr-3 text-right">Amount</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filtered.map((tx) => (
                <tr key={tx.id} className="group hover:bg-slate-950/40">
                  <td className="py-3 pr-3 whitespace-nowrap text-slate-300">
                    {formatTxDateFriendly(tx.txDate)}
                  </td>
                  <td className="py-3 pr-3">
                    <div className="font-medium text-white">{tx.merchant}</div>
                    {tx.notes && <div className="mt-0.5 text-[11px] text-slate-500">{tx.notes}</div>}
                  </td>
                  <td className="py-3 pr-3 whitespace-nowrap">
                    <span className="rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                      {tx.category}
                    </span>
                  </td>
                  <td className="py-3 pr-3 text-right font-semibold whitespace-nowrap text-white">
                    {formatCurrency(tx.amount)}
                  </td>
                  <td className="py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(tx)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
                        title="Edit transaction"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={deletingId === tx.id}
                        onClick={() => onDelete(tx)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-300 disabled:opacity-50"
                        title="Delete transaction"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
