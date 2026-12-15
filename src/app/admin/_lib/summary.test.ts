import { describe, expect, it } from 'vitest';
import { filterUsers, parsePaymentFilter, parseUserFilter, parseView } from './filters';
import { type AdminUser, buildRows, type PaymentRow, summarize, userStatus } from './summary';

const NOW = new Date('2026-12-15T12:00:00Z');
const DAY = 24 * 60 * 60 * 1000;
const at = (days: number) => new Date(NOW.getTime() + days * DAY);

const user = (id: string, daysAgo: number, isAdmin = false): AdminUser => ({
  id,
  name: id,
  email: `${id}@example.com`,
  createdAt: NOW.getTime() - daysAgo * DAY,
  lastActiveAt: null,
  isAdmin,
});

let nextId = 0;
const payment = (userId: string, overrides: Partial<PaymentRow> = {}): PaymentRow => ({
  id: `pi_${(nextId += 1)}`,
  userId,
  amountMnt: 19900,
  status: 'paid',
  createdAt: at(-1),
  paidAt: at(-1),
  accessFrom: at(-1),
  accessUntil: at(29),
  refundedAt: null,
  refundedMnt: null,
  chargeId: null,
  ...overrides,
});

const refunded = (userId: string, overrides: Partial<PaymentRow> = {}) =>
  payment(userId, {
    status: 'refunded',
    accessFrom: null,
    accessUntil: null,
    refundedAt: NOW,
    refundedMnt: 19900,
    ...overrides,
  });

describe('userStatus', () => {
  it('is admin for an admin, whatever they paid', () => {
    expect(userStatus(true, [], NOW)).toBe('admin');
  });

  it('is paid while a paid month is running', () => {
    expect(userStatus(false, [payment('a')], NOW)).toBe('paid');
  });

  it('is refunded when the only payment was refunded', () => {
    expect(userStatus(false, [refunded('a')], NOW)).toBe('refunded');
  });

  it('is expired once the paid months have ended', () => {
    expect(userStatus(false, [payment('a', { accessUntil: at(-2) })], NOW)).toBe('expired');
  });

  it('is free with no payment or only pending, failed or canceled ones', () => {
    expect(userStatus(false, [], NOW)).toBe('free');
    const open = (['pending', 'failed', 'canceled'] as const).map((status) =>
      payment('a', { status, paidAt: null, accessUntil: null }),
    );
    expect(userStatus(false, open, NOW)).toBe('free');
  });

  it('is refunded when the latest payment was refunded after an expired one', () => {
    const old = payment('a', { paidAt: at(-60), accessUntil: at(-30) });
    expect(userStatus(false, [old, refunded('a', { paidAt: at(-5) })], NOW)).toBe('refunded');
  });
});

describe('buildRows', () => {
  it('fills bought date, end date, days left, times and money kept', () => {
    const rows = buildRows(
      [user('a', 3)],
      new Map([['a', 7]]),
      [payment('a'), refunded('a', { paidAt: at(-2) })],
      NOW,
    );
    expect(rows[0]).toMatchObject({
      lessonsPassed: 7,
      status: 'paid',
      boughtAt: at(-1),
      accessUntil: at(29),
      daysLeft: 29,
      timesPaid: 2,
      totalPaidMnt: 19900,
      refundedMnt: 19900,
    });
  });
});

describe('summarize', () => {
  it('counts each status once, ending soon at 3 days, and revenue minus refunds', () => {
    const users = [
      user('admin', 1, true),
      user('paid', 2),
      user('soon', 30),
      user('gone', 30),
      user('back', 30),
      user('free', 30),
    ];
    const payments = [
      payment('paid'),
      payment('soon', { accessUntil: at(3) }),
      payment('gone', { accessUntil: at(-1) }),
      refunded('back', { refundedMnt: 5000 }),
    ];
    const rows = buildRows(users, new Map(), payments, NOW);
    expect(summarize(rows, payments, NOW)).toEqual({
      signedUp: 6,
      paid: 2,
      free: 1,
      expired: 1,
      refunded: 1,
      endingSoon: 1,
      netRevenueMnt: 4 * 19900 - 5000,
      refundedTotalMnt: 5000,
      newThisWeek: 2,
    });
    expect(filterUsers(rows, 'ending', NOW).map((row) => row.id)).toEqual(['soon']);
    expect(filterUsers(rows, 'admin', NOW).map((row) => row.id)).toEqual(['admin']);
  });
});

describe('filters', () => {
  it('reads known values and treats anything else as all', () => {
    expect(parseUserFilter('refunded')).toBe('refunded');
    expect(parseUserFilter('<script>')).toBe('all');
    expect(parseUserFilter(['paid', 'free'])).toBe('all');
    expect(parsePaymentFilter('pending')).toBe('pending');
    expect(parsePaymentFilter(undefined)).toBe('all');
    expect(parseView('payments')).toBe('payments');
    expect(parseView('x')).toBe('users');
  });
});
