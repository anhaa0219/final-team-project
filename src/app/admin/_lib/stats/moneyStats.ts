import { isGift } from '@/lib/gift';
import { formatMnt } from '@/lib/pricing';
import { type PaymentRow, type UserRow, wasPaid } from '../summary';
import { CATEGORY } from './colors';
import { lastDays, monthKey, monthsSince, perDay, type Point } from './days';
import type { Part } from './parts';

export type MoneyStats = {
  paidNow: number;
  giftNow: number;
  /** Share of users who ever paid, in whole percent. */
  conversionPct: number;
  /** Of those who paid, the share who paid more than once. */
  repeatPct: number;
  /** Paid once or more, month over, never paid again. */
  stopped: number;
  netRevenueMnt: number;
  refundedMnt: number;
  revenueInRangeMnt: number;
  statuses: Part[];
  revenueDaily: Point[];
  revenueMonthly: Point[];
  attempts: Part[];
};

const percent = (part: number, whole: number) =>
  whole === 0 ? 0 : Math.round((part / whole) * 100);
const MONTHS_SHOWN = 12;

function revenueByMonth(taken: PaymentRow[], now: Date): Point[] {
  const paidDates = taken.flatMap((payment) => (payment.paidAt ? [payment.paidAt] : []));
  const months = monthsSince(paidDates, now, MONTHS_SHOWN);
  const totals = new Map(months.map((month) => [month, 0]));
  for (const payment of taken) {
    if (!payment.paidAt) continue;
    const key = monthKey(payment.paidAt);
    const total = totals.get(key);
    if (total !== undefined) totals.set(key, total + payment.amountMnt);
  }
  return months.map((month) => {
    const value = totals.get(month) ?? 0;
    return { key: month, label: month, value, tip: `${month} · ${formatMnt(value)}` };
  });
}

/** Who pays, who stopped, and the money. `rows` has no admins; `payments` is every row. */
export function moneyStats(
  rows: UserRow[],
  payments: PaymentRow[],
  now: Date,
  rangeDays: number,
): MoneyStats {
  const count = (status: UserRow['status']) => rows.filter((row) => row.status === status).length;
  const payers = rows.filter((row) => row.timesPaid > 0).length;
  const taken = payments.filter(wasPaid);
  const refundedMnt = taken.reduce((sum, payment) => sum + (payment.refundedMnt ?? 0), 0);
  const revenueDaily = perDay(
    taken.flatMap((payment) =>
      payment.paidAt ? [{ at: payment.paidAt, amount: payment.amountMnt }] : [],
    ),
    lastDays(now, rangeDays),
    formatMnt,
  );
  const bought = payments.filter((payment) => !isGift(payment.id));
  const attempt = (status: PaymentRow['status']) =>
    bought.filter((payment) => payment.status === status).length;
  return {
    paidNow: count('paid'),
    giftNow: count('gift'),
    conversionPct: percent(payers, rows.length),
    repeatPct: percent(rows.filter((row) => row.timesPaid > 1).length, payers),
    stopped: count('expired'),
    netRevenueMnt: taken.reduce((sum, payment) => sum + payment.amountMnt, 0) - refundedMnt,
    refundedMnt,
    revenueInRangeMnt: revenueDaily.reduce((sum, point) => sum + point.value, 0),
    statuses: [
      { key: 'paid', label: 'Төлсөн', value: count('paid'), color: CATEGORY.yellow },
      { key: 'gift', label: 'Бэлэг', value: count('gift'), color: CATEGORY.violet },
      { key: 'expired', label: 'Хугацаа дууссан', value: count('expired'), color: CATEGORY.orange },
      { key: 'refunded', label: 'Буцаасан', value: count('refunded'), color: CATEGORY.blue },
      { key: 'free', label: 'Үнэгүй', value: count('free'), color: CATEGORY.gray },
    ],
    revenueDaily,
    revenueMonthly: revenueByMonth(taken, now),
    attempts: [
      { key: 'paid', label: 'Төлсөн', value: attempt('paid'), color: CATEGORY.yellow },
      { key: 'pending', label: 'Хүлээгдэж буй', value: attempt('pending'), color: CATEGORY.blue },
      { key: 'failed', label: 'Амжилтгүй', value: attempt('failed'), color: CATEGORY.magenta },
      { key: 'canceled', label: 'Цуцалсан', value: attempt('canceled'), color: CATEGORY.gray },
      { key: 'refunded', label: 'Буцаасан', value: attempt('refunded'), color: CATEGORY.orange },
    ],
  };
}
