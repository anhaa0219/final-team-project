import { z } from 'zod';
import { isGift } from '@/lib/gift';
import { isEndingSoon, type PaymentView, type UserRow } from './summary';

// The admin page's URL state: ?view=stats|users|payments|feedback|placement, ?range= (stats),
// ?status= (users), ?payment= (payments), ?level= (placement).
// Every value is parsed with zod; anything unknown means "all".

export const UserFilter = z.enum([
  'all',
  'paid',
  'gift',
  'ending',
  'expired',
  'refunded',
  'free',
  'admin',
]);
export type UserFilter = z.infer<typeof UserFilter>;

export const PaymentFilter = z.enum([
  'all',
  'pending',
  'paid',
  'gift',
  'failed',
  'canceled',
  'refunded',
]);
export type PaymentFilter = z.infer<typeof PaymentFilter>;

export const AdminView = z.enum(['stats', 'users', 'payments', 'feedback', 'placement']);
export type AdminView = z.infer<typeof AdminView>;

export function parseView(value: unknown): AdminView {
  const parsed = AdminView.safeParse(value);
  return parsed.success ? parsed.data : 'stats';
}

export function parseUserFilter(value: unknown): UserFilter {
  const parsed = UserFilter.safeParse(value);
  return parsed.success ? parsed.data : 'all';
}

export function parsePaymentFilter(value: unknown): PaymentFilter {
  const parsed = PaymentFilter.safeParse(value);
  return parsed.success ? parsed.data : 'all';
}

export function filterUsers(rows: UserRow[], filter: UserFilter, now: Date): UserRow[] {
  if (filter === 'all') return rows;
  if (filter === 'ending') return rows.filter((row) => isEndingSoon(row, now));
  return rows.filter((row) => row.status === filter);
}

export function filterPayments(payments: PaymentView[], filter: PaymentFilter): PaymentView[] {
  if (filter === 'all') return payments;
  if (filter === 'gift') return payments.filter((payment) => isGift(payment.id));
  return payments.filter((payment) => payment.status === filter && !isGift(payment.id));
}

/** How many days the stats charts look back. */
export const StatsRange = z.enum(['7', '30', '90']);
export type StatsRange = z.infer<typeof StatsRange>;

export function parseRange(value: unknown): StatsRange {
  const parsed = StatsRange.safeParse(value);
  return parsed.success ? parsed.data : '30';
}

/** Placement-test people list: one level, or everyone. */
export const LevelFilter = z.enum(['all', 'passed', 'near', 'low', 'unfinished']);
export type LevelFilter = z.infer<typeof LevelFilter>;

export function parseLevelFilter(value: unknown): LevelFilter {
  const parsed = LevelFilter.safeParse(value);
  return parsed.success ? parsed.data : 'all';
}
