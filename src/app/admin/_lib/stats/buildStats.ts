import type { FeedbackRow } from '../feedbackViews';
import type { ActivityRow } from './activeDays';
import type { PaymentRow, UserRow } from '../summary';
import { lastDays, perDay, type Point } from './days';
import { learningStats, type LearningStats, type PassRow } from './learningStats';
import { moneyStats, type MoneyStats } from './moneyStats';
import { userStats, type UserStats } from './userStats';

export type StatsData = {
  users: UserStats;
  money: MoneyStats;
  learning: LearningStats;
  feedback: { total: number; inRange: number; daily: Point[] };
};

type StatsInput = {
  rows: UserRow[];
  payments: PaymentRow[];
  passes: PassRow[];
  feedback: FeedbackRow[];
  visits: ActivityRow[];
  now: Date;
  rangeDays: number;
};

/** Every number and series of the Статистик view. Admins are left out of all of them. */
export function buildStats(input: StatsInput) {
  const { rows, payments, passes, feedback, visits, now, rangeDays } = input;
  const users = rows.filter((row) => !row.isAdmin);
  const adminIds = new Set(rows.filter((row) => row.isAdmin).map((row) => row.id));
  const userIds = new Set(users.map((row) => row.id));
  const notAdmin = <T extends { userId: string }>(item: T) => !adminIds.has(item.userId);
  /** Activity counts only current, non-admin users (deleted accounts are left out too). */
  const isUser = <T extends { userId: string }>(item: T) => userIds.has(item.userId);
  const signals = {
    visits: visits.filter(isUser),
    lastSeen: users.map((row) => ({ userId: row.id, at: row.lastActiveAt })),
    actions: [
      ...passes.map((pass) => ({ userId: pass.userId, at: pass.passedAt })),
      ...payments.map((payment) => ({ userId: payment.userId, at: payment.createdAt })),
      ...feedback.map((item) => ({ userId: item.userId, at: item.createdAt })),
    ].filter(isUser),
  };
  const messages = feedback.filter(notAdmin);
  const daily = perDay(
    messages.map((item) => ({ at: item.createdAt })),
    lastDays(now, rangeDays),
    (n) => `${n} мессеж`,
  );
  const stats: StatsData = {
    users: userStats(users, signals, now, rangeDays),
    money: moneyStats(users, payments.filter(notAdmin), now, rangeDays),
    learning: learningStats(users, passes.filter(notAdmin), now, rangeDays),
    feedback: {
      total: messages.length,
      inRange: daily.reduce((sum, point) => sum + point.value, 0),
      daily,
    },
  };
  return stats;
}
