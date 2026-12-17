import { z } from 'zod';
import { isEndingSoon, type PaymentView, type UserRow } from './summary';

// The admin page's URL state: ?view=users|payments|feedback, ?status= (users), ?payment= (payments).
// Every value is parsed with zod; anything unknown means "all".

export const UserFilter = z.enum(['all', 'paid', 'ending', 'expired', 'refunded', 'free', 'admin']);
export type UserFilter = z.infer<typeof UserFilter>;

export const PaymentFilter = z.enum(['all', 'pending', 'paid', 'failed', 'canceled', 'refunded']);
export type PaymentFilter = z.infer<typeof PaymentFilter>;

export const AdminView = z.enum(['users', 'payments', 'feedback']);
export type AdminView = z.infer<typeof AdminView>;

export function parseView(value: unknown): AdminView {
  const parsed = AdminView.safeParse(value);
  return parsed.success ? parsed.data : 'users';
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
  return payments.filter((payment) => payment.status === filter);
}
