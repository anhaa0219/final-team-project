import { z } from 'zod';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'canceled';
export type Tier = 'paid' | 'free';
export type TierFilter = Tier | 'all';

/** A signed-up user as the admin page needs it (read from Clerk). */
export type AdminUser = {
  id: string;
  name: string;
  email: string | null;
  createdAt: number;
  lastActiveAt: number | null;
};

/** One Wire.mn payment (read from the `payments` table). */
export type PaymentRow = {
  userId: string;
  amountMnt: number;
  status: PaymentStatus;
  paidAt: Date | null;
  accessUntil: Date | null;
};

export type UserRow = AdminUser & {
  lessonsPassed: number;
  tier: Tier;
  lastPayment: { amountMnt: number; paidAt: Date } | null;
};

export type AdminStats = {
  signedUp: number;
  paid: number;
  free: number;
  revenueMnt: number;
  newThisWeek: number;
};

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/** Paid while some paid payment has no end date or ends in the future. */
export function tierOf(payments: PaymentRow[], now: Date): Tier {
  const isActive = (payment: PaymentRow) =>
    payment.status === 'paid' && (!payment.accessUntil || payment.accessUntil > now);
  return payments.some(isActive) ? 'paid' : 'free';
}

function newestPaid(payments: PaymentRow[]): UserRow['lastPayment'] {
  let newest: UserRow['lastPayment'] = null;
  for (const payment of payments) {
    if (payment.status !== 'paid' || !payment.paidAt) continue;
    if (!newest || payment.paidAt > newest.paidAt) {
      newest = { amountMnt: payment.amountMnt, paidAt: payment.paidAt };
    }
  }
  return newest;
}

/** Joins Clerk users with their passed-lesson counts and payments, keeping the users' order. */
export function buildRows(
  users: AdminUser[],
  lessons: Map<string, number>,
  payments: PaymentRow[],
  now: Date,
): UserRow[] {
  const paymentsByUser = new Map<string, PaymentRow[]>();
  for (const payment of payments) {
    const list = paymentsByUser.get(payment.userId) ?? [];
    list.push(payment);
    paymentsByUser.set(payment.userId, list);
  }
  return users.map((user) => {
    const own = paymentsByUser.get(user.id) ?? [];
    return {
      ...user,
      lessonsPassed: lessons.get(user.id) ?? 0,
      tier: tierOf(own, now),
      lastPayment: newestPaid(own),
    };
  });
}

/** The five numbers at the top of the admin page. */
export function summarize(rows: UserRow[], payments: PaymentRow[], now: Date): AdminStats {
  const paid = rows.filter((row) => row.tier === 'paid').length;
  const revenueMnt = payments
    .filter((payment) => payment.status === 'paid')
    .reduce((sum, payment) => sum + payment.amountMnt, 0);
  const newThisWeek = rows.filter((row) => now.getTime() - row.createdAt <= WEEK_MS).length;
  return { signedUp: rows.length, paid, free: rows.length - paid, revenueMnt, newThisWeek };
}

const TierFilterSchema = z.enum(['all', 'paid', 'free']);

/** Reads `?tier=` safely: anything but "paid" or "free" means all users. */
export function parseTierFilter(value: unknown): TierFilter {
  const parsed = TierFilterSchema.safeParse(value);
  return parsed.success ? parsed.data : 'all';
}

export function filterRows(rows: UserRow[], filter: TierFilter): UserRow[] {
  if (filter === 'all') return rows;
  return rows.filter((row) => row.tier === filter);
}
