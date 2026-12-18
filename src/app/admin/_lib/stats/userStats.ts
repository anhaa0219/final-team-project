import { DAY_MS } from '@/lib/pricing';
import type { UserRow } from '../summary';
import { RECENCY } from './colors';
import { dayKey, lastDays, perDay, type Point, runningTotal } from './days';
import type { Part } from './parts';

export type UserStats = {
  total: number;
  activeToday: number;
  active7: number;
  active30: number;
  /** Not seen for more than 30 days. */
  lost: number;
  /** Signed up before today and never came back after the day they signed up. */
  neverReturned: number;
  newInRange: number;
  activity: Part[];
  signups: Point[];
  growth: Point[];
};

const people = (n: number) => `${n} хүн`;

/** Last time Clerk saw the user; the sign-up time if never. */
const lastSeen = (row: UserRow) => row.lastActiveAt ?? row.createdAt;

/** Who is active and who stopped coming, plus sign-ups per day. `rows` has no admins. */
export function userStats(rows: UserRow[], now: Date, rangeDays: number): UserStats {
  const today = dayKey(now);
  const ageDays = (row: UserRow) => (now.getTime() - lastSeen(row)) / DAY_MS;
  const seenToday = rows.filter((row) => dayKey(lastSeen(row)) === today).length;
  const within = (days: number) => rows.filter((row) => ageDays(row) <= days).length;
  const active7 = within(7);
  const active30 = within(30);
  const lost = rows.length - active30;
  const days = lastDays(now, rangeDays);
  const signups = perDay(
    rows.map((row) => ({ at: row.createdAt })),
    days,
    (n) => `${n} шинэ`,
  );
  const newInRange = signups.reduce((sum, point) => sum + point.value, 0);
  return {
    total: rows.length,
    activeToday: seenToday,
    active7,
    active30,
    lost,
    neverReturned: rows.filter(
      (row) => dayKey(row.createdAt) !== today && dayKey(lastSeen(row)) === dayKey(row.createdAt),
    ).length,
    newInRange,
    activity: [
      { key: 'today', label: 'Өнөөдөр', value: seenToday, color: RECENCY[0] },
      { key: 'week', label: '1–7 хоног', value: active7 - seenToday, color: RECENCY[1] },
      { key: 'month', label: '8–30 хоног', value: active30 - active7, color: RECENCY[2] },
      { key: 'lost', label: '30+ хоног', value: lost, color: RECENCY[3] },
    ],
    signups,
    growth: runningTotal(signups, rows.length - newInRange, people),
  };
}
