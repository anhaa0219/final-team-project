import { DAY_MS, RENEW_WARNING_DAYS } from '@/lib/pricing';
import type { PaymentStatus } from '@/types/payments';

export type { PaymentStatus } from '@/types/payments';

/** Admin (Clerk role) → paid (active month) → refunded → expired → free (never paid). */
export type UserStatus = 'admin' | 'paid' | 'refunded' | 'expired' | 'free';

/** A signed-up user as the admin page needs it (read from Clerk). */
export type AdminUser = {
  id: string;
  name: string;
  email: string | null;
  createdAt: number;
  lastActiveAt: number | null;
  isAdmin: boolean;
};

/** One Wire.mn payment (read from the `payments` table). */
export type PaymentRow = {
  id: string;
  userId: string;
  amountMnt: number;
  status: PaymentStatus;
  createdAt: Date;
  paidAt: Date | null;
  accessFrom: Date | null;
  accessUntil: Date | null;
  refundedAt: Date | null;
  refundedMnt: number | null;
  chargeId: string | null;
};

export type PaymentView = PaymentRow & { userName: string; userEmail: string | null };

export type UserRow = AdminUser & {
  lessonsPassed: number;
  status: UserStatus;
  /** Latest paid_at of a payment that still counts (not refunded). */
  boughtAt: Date | null;
  /** End of the paid chain (in the past for an expired user). */
  accessUntil: Date | null;
  /** Whole days left, only while paid. */
  daysLeft: number | null;
  /** Payments that went through, refunded ones included. */
  timesPaid: number;
  /** Money kept: paid amounts minus refunds. */
  totalPaidMnt: number;
  refundedMnt: number;
};

export type AdminStats = {
  signedUp: number;
  paid: number;
  free: number;
  expired: number;
  refunded: number;
  endingSoon: number;
  netRevenueMnt: number;
  refundedTotalMnt: number;
  newThisWeek: number;
};

const WEEK_MS = 7 * DAY_MS;

/** Rows money was taken for: paid, or paid and later refunded. */
const wasPaid = (payment: PaymentRow) => payment.status === 'paid' || payment.status === 'refunded';

const latest = (dates: (Date | null)[]): Date | null =>
  dates.reduce<Date | null>((max, date) => (date && (!max || date > max) ? date : max), null);

export function userStatus(isAdmin: boolean, payments: PaymentRow[], now: Date): UserStatus {
  if (isAdmin) return 'admin';
  const paid = payments.filter((payment) => payment.status === 'paid');
  if (paid.some((payment) => payment.accessUntil && payment.accessUntil > now)) return 'paid';
  const closed = payments
    .filter(wasPaid)
    .sort((a, b) => (b.paidAt?.getTime() ?? 0) - (a.paidAt?.getTime() ?? 0));
  if (closed.length === 0) return 'free';
  return closed[0]?.status === 'refunded' ? 'refunded' : 'expired';
}

function groupByUser(payments: PaymentRow[]): Map<string, PaymentRow[]> {
  const byUser = new Map<string, PaymentRow[]>();
  for (const payment of payments) {
    byUser.set(payment.userId, [...(byUser.get(payment.userId) ?? []), payment]);
  }
  return byUser;
}

/** Joins Clerk users with their passed-level counts and payments, keeping the users' order. */
export function buildRows(
  users: AdminUser[],
  lessons: Map<string, number>,
  payments: PaymentRow[],
  now: Date,
): UserRow[] {
  const byUser = groupByUser(payments);
  return users.map((user) => {
    const own = byUser.get(user.id) ?? [];
    const paid = own.filter((payment) => payment.status === 'paid');
    const taken = own.filter(wasPaid);
    const status = userStatus(user.isAdmin, own, now);
    const accessUntil = latest(paid.map((payment) => payment.accessUntil));
    const refundedMnt = taken.reduce((sum, payment) => sum + (payment.refundedMnt ?? 0), 0);
    return {
      ...user,
      lessonsPassed: lessons.get(user.id) ?? 0,
      status,
      boughtAt: latest(paid.map((payment) => payment.paidAt)),
      accessUntil,
      daysLeft:
        status === 'paid' && accessUntil
          ? Math.ceil((accessUntil.getTime() - now.getTime()) / DAY_MS)
          : null,
      timesPaid: taken.length,
      totalPaidMnt: taken.reduce((sum, payment) => sum + payment.amountMnt, 0) - refundedMnt,
      refundedMnt,
    };
  });
}

export function isEndingSoon(row: UserRow, now: Date): boolean {
  if (row.status !== 'paid' || !row.accessUntil) return false;
  return row.accessUntil.getTime() - now.getTime() <= RENEW_WARNING_DAYS * DAY_MS;
}

/** The headline numbers at the top of the admin page. */
export function summarize(rows: UserRow[], payments: PaymentRow[], now: Date): AdminStats {
  const count = (status: UserStatus) => rows.filter((row) => row.status === status).length;
  const taken = payments.filter(wasPaid);
  const refundedTotalMnt = taken.reduce((sum, payment) => sum + (payment.refundedMnt ?? 0), 0);
  return {
    signedUp: rows.length,
    paid: count('paid'),
    free: count('free'),
    expired: count('expired'),
    refunded: count('refunded'),
    endingSoon: rows.filter((row) => isEndingSoon(row, now)).length,
    netRevenueMnt: taken.reduce((sum, payment) => sum + payment.amountMnt, 0) - refundedTotalMnt,
    refundedTotalMnt,
    newThisWeek: rows.filter((row) => now.getTime() - row.createdAt <= WEEK_MS).length,
  };
}

/** Payments newest first, with the payer's name and email when Clerk returned them. */
export function paymentViews(payments: PaymentRow[], users: AdminUser[]): PaymentView[] {
  const byId = new Map(users.map((user) => [user.id, user]));
  return [...payments]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .map((payment) => ({
      ...payment,
      userName: byId.get(payment.userId)?.name ?? payment.userId,
      userEmail: byId.get(payment.userId)?.email ?? null,
    }));
}
