export function formatTodayDisplay(date: Date = new Date()): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function getCurrentYear(date: Date = new Date()): number {
  return date.getFullYear();
}
