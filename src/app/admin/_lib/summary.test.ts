import { describe, expect, it } from 'vitest';
import {
  type AdminUser,
  buildRows,
  filterRows,
  parseTierFilter,
  type PaymentRow,
  summarize,
  tierOf,
} from './summary';

const NOW = new Date('2026-12-15T12:00:00Z');
const DAY = 24 * 60 * 60 * 1000;

const user = (id: string, daysAgo: number): AdminUser => ({
  id,
  name: id,
  email: `${id}@example.com`,
  createdAt: NOW.getTime() - daysAgo * DAY,
  lastActiveAt: null,
});

const payment = (userId: string, overrides: Partial<PaymentRow> = {}): PaymentRow => ({
  userId,
  amountMnt: 15000,
  status: 'paid',
  paidAt: new Date(NOW.getTime() - DAY),
  accessUntil: null,
  ...overrides,
});

describe('tierOf', () => {
  it('is paid for a paid payment with no end date', () => {
    expect(tierOf([payment('a')], NOW)).toBe('paid');
  });

  it('is paid while accessUntil is in the future', () => {
    expect(tierOf([payment('a', { accessUntil: new Date(NOW.getTime() + DAY) })], NOW)).toBe(
      'paid',
    );
  });

  it('is free once accessUntil has passed', () => {
    expect(tierOf([payment('a', { accessUntil: new Date(NOW.getTime() - DAY) })], NOW)).toBe(
      'free',
    );
  });

  it('is free with only pending, failed or canceled payments', () => {
    const notPaid = (['pending', 'failed', 'canceled'] as const).map((status) =>
      payment('a', { status, paidAt: null }),
    );
    expect(tierOf(notPaid, NOW)).toBe('free');
    expect(tierOf([], NOW)).toBe('free');
  });
});

describe('buildRows', () => {
  it('joins lessons and payments by user id, defaulting lessons to 0', () => {
    const rows = buildRows([user('a', 1), user('b', 2)], new Map([['a', 54]]), [payment('b')], NOW);
    expect(rows.map((r) => [r.id, r.lessonsPassed, r.tier])).toEqual([
      ['a', 54, 'free'],
      ['b', 0, 'paid'],
    ]);
  });

  it('shows the newest paid payment as lastPayment, ignoring pending ones', () => {
    const older = payment('a', { amountMnt: 10000, paidAt: new Date(NOW.getTime() - 5 * DAY) });
    const newer = payment('a', { amountMnt: 20000, paidAt: new Date(NOW.getTime() - DAY) });
    const pending = payment('a', { amountMnt: 99000, status: 'pending', paidAt: null });
    const [row] = buildRows([user('a', 9)], new Map(), [older, pending, newer], NOW);
    expect(row.lastPayment).toEqual({ amountMnt: 20000, paidAt: newer.paidAt });
  });

  it('has no lastPayment for a user who never paid', () => {
    const [row] = buildRows([user('a', 1)], new Map(), [], NOW);
    expect(row.lastPayment).toBeNull();
  });
});

describe('summarize', () => {
  it('counts signups, tiers, revenue from paid payments only, and new users this week', () => {
    const users = [user('a', 1), user('b', 6), user('c', 8), user('d', 30)];
    const payments = [
      payment('a'),
      payment('c', { accessUntil: new Date(NOW.getTime() - DAY), amountMnt: 5000 }),
      payment('d', { status: 'pending', paidAt: null, amountMnt: 70000 }),
    ];
    const rows = buildRows(users, new Map(), payments, NOW);
    expect(summarize(rows, payments, NOW)).toEqual({
      signedUp: 4,
      paid: 1,
      free: 3,
      revenueMnt: 20000,
      newThisWeek: 2,
    });
  });
});

describe('tier filter', () => {
  it('accepts paid and free, and treats anything else as all', () => {
    expect(parseTierFilter('paid')).toBe('paid');
    expect(parseTierFilter('free')).toBe('free');
    expect(parseTierFilter('<script>')).toBe('all');
    expect(parseTierFilter(undefined)).toBe('all');
    expect(parseTierFilter(['paid', 'free'])).toBe('all');
  });

  it('keeps only rows of the chosen tier', () => {
    const rows = buildRows([user('a', 1), user('b', 1)], new Map(), [payment('b')], NOW);
    expect(filterRows(rows, 'paid').map((r) => r.id)).toEqual(['b']);
    expect(filterRows(rows, 'free').map((r) => r.id)).toEqual(['a']);
    expect(filterRows(rows, 'all')).toHaveLength(2);
  });
});
