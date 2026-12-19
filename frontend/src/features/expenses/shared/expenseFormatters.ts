import type { BudgetAlertDto } from '../types/expense.types';

const USD_FORMATTER = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatCurrency(amount: number): string {
  return USD_FORMATTER.format(amount);
}

export function getCurrentBillingMonth(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function shiftBillingMonth(billingMonth: string, deltaMonths: number): string {
  const [y, m] = billingMonth.split('-').map(Number);
  const dt = new Date(y, (m ?? 1) - 1 + deltaMonths, 1);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
}

export function formatBillingMonthFriendly(billingMonth: string): string {
  const [y, m] = billingMonth.split('-').map(Number);
  const dt = new Date(y, (m ?? 1) - 1, 1);
  return dt.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function formatTxDateFriendly(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, (m ?? 1) - 1, d ?? 1);
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function getDefaultDateForMonth(billingMonth: string): string {
  const today = getTodayIsoDate();
  if (today.startsWith(billingMonth)) {
    return today;
  }
  return `${billingMonth}-01`;
}

export function supportsDesktopNotifications(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function fireDesktopBudgetAlerts(alerts: BudgetAlertDto[]): void {
  if (!supportsDesktopNotifications() || Notification.permission !== 'granted') {
    return;
  }
  for (const alert of alerts) {
    const isExceeded = alert.thresholdType === 'EXCEEDED';
    const title = isExceeded
      ? `Budget Exceeded: ${alert.category}`
      : `Budget Warning: ${alert.category}`;
    const body = `${formatCurrency(alert.spentAmount)} spent of ${formatCurrency(alert.limitAmount)} monthly limit (${alert.billingMonth}).`;
    new Notification(title, { body });
  }
}
