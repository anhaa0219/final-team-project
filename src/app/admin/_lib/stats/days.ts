import { DAY_MS } from '@/lib/pricing';

// Day and month buckets for the stats charts, always in Ulaanbaatar time (UTC+8, no daylight saving,
// so stepping by 24 hours never skips or repeats a day).

const DAY = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Ulaanbaatar',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** One column, bar or point of a chart: its axis label, value and the text shown on hover. */
export type Point = { key: string; label: string; value: number; tip: string };

/** "2026-12-18" */
export function dayKey(value: Date | number): string {
  return DAY.format(value);
}

/** "2026-12" */
export function monthKey(value: Date | number): string {
  return dayKey(value).slice(0, 7);
}

/** The last `days` day keys, oldest first, today last. */
export function lastDays(now: Date, days: number): string[] {
  return Array.from({ length: days }, (_, i) => dayKey(now.getTime() - (days - 1 - i) * DAY_MS));
}

/** "12-18" for an axis. */
export const shortDay = (key: string): string => key.slice(5);

/**
 * Sums `amount` (1 when left out) per day over `days`; anything outside the window is dropped.
 * `describe` writes the hover text for a day's total.
 */
export function perDay(
  items: { at: Date | number; amount?: number }[],
  days: string[],
  describe: (value: number) => string,
): Point[] {
  const totals = new Map(days.map((day) => [day, 0]));
  for (const item of items) {
    const key = dayKey(item.at);
    const total = totals.get(key);
    if (total !== undefined) totals.set(key, total + (item.amount ?? 1));
  }
  return days.map((day) => {
    const value = totals.get(day) ?? 0;
    return { key: day, label: shortDay(day), value, tip: `${day} · ${describe(value)}` };
  });
}

/** Running total per day: `before` (everything older than the window) plus each day's count. */
export function runningTotal(daily: Point[], before: number, describe: (n: number) => string) {
  let total = before;
  return daily.map((point) => {
    total += point.value;
    return { ...point, value: total, tip: `${point.key} · ${describe(total)}` };
  });
}

/** Month keys from the oldest date given up to this month, at most `limit`, oldest first. */
export function monthsSince(dates: (Date | number)[], now: Date, limit: number): string[] {
  const current = monthKey(now);
  const oldest = dates.map(monthKey).reduce((min, key) => (key < min ? key : min), current);
  const months: string[] = [];
  let [year, month] = current.split('-').map(Number) as [number, number];
  while (months.length < limit) {
    const key = `${year}-${String(month).padStart(2, '0')}`;
    months.unshift(key);
    if (key <= oldest) break;
    month -= 1;
    if (month === 0) {
      month = 12;
      year -= 1;
    }
  }
  return months;
}
