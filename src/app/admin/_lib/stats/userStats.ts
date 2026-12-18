import type { UserRow } from '../summary';
import {
  type ActivitySignals,
  activeDaysByUser,
  activeOnAny,
  dailyActive,
  lastActiveDay,
} from './activeDays';
import { CATEGORY } from './colors';
import { dayKey, lastDays, perDay, type Point, runningTotal } from './days';
import type { Part } from './parts';

export type UserStats = {
  total: number;
  activeToday: number;
  active7: number;
  active30: number;
  /** No activity in the last 30 days. */
  lost: number;
  newInRange: number;
  /** Every user in exactly one group (pie). */
  groups: Part[];
  dailyActive: Point[];
  signups: Point[];
  growth: Point[];
};

type Group = 'paid' | 'gift' | 'stopped' | 'lost' | 'active' | 'once' | 'inactive';

/** Pie order and colours: neighbours were checked for colour-blind separation as a ring. */
const GROUPS: { key: Group; label: string; color: string }[] = [
  { key: 'paid', label: 'Төлсөн (эрхтэй)', color: CATEGORY.yellow },
  { key: 'gift', label: 'Бэлгийн сартай', color: CATEGORY.violet },
  { key: 'stopped', label: 'Төлөөд зогссон', color: CATEGORY.orange },
  { key: 'lost', label: 'Алдагдсан (30+ хоног)', color: CATEGORY.gray },
  { key: 'active', label: 'Идэвхтэй (7 хоногт)', color: CATEGORY.green },
  { key: 'once', label: 'Нэг л орсон', color: CATEGORY.blue },
  { key: 'inactive', label: 'Идэвхгүй (8–30 хоног)', color: CATEGORY.magenta },
];

/** Paying status first, then how recently and how often a free user comes. */
function groupOf(
  row: UserRow,
  days: Set<string> | undefined,
  week: Set<string>,
  month: Set<string>,
): Group {
  if (row.status === 'paid') return 'paid';
  if (row.status === 'gift') return 'gift';
  if (row.status === 'expired' || row.status === 'refunded') return 'stopped';
  const last = lastActiveDay(days);
  if (last && week.has(last)) return 'active';
  if (!days || days.size <= 1) return 'once';
  return last && month.has(last) ? 'inactive' : 'lost';
}

/** Who uses the site day by day, and every user sorted into one group. `rows` has no admins. */
export function userStats(
  rows: UserRow[],
  signals: ActivitySignals,
  now: Date,
  rangeDays: number,
): UserStats {
  const byUser = activeDaysByUser(signals);
  const week = lastDays(now, 7);
  const month = lastDays(now, 30);
  const weekSet = new Set(week);
  const monthSet = new Set(month);
  const counts = new Map<Group, number>();
  for (const row of rows) {
    const group = groupOf(row, byUser.get(row.id), weekSet, monthSet);
    counts.set(group, (counts.get(group) ?? 0) + 1);
  }
  const active30 = activeOnAny(byUser, month);
  const days = lastDays(now, rangeDays);
  const signups = perDay(
    rows.map((row) => ({ at: row.createdAt })),
    days,
    (n) => `${n} шинэ`,
  );
  const newInRange = signups.reduce((sum, point) => sum + point.value, 0);
  return {
    total: rows.length,
    activeToday: activeOnAny(byUser, [dayKey(now)]),
    active7: activeOnAny(byUser, week),
    active30,
    lost: rows.length - active30,
    newInRange,
    groups: GROUPS.map((group) => ({ ...group, value: counts.get(group.key) ?? 0 })),
    dailyActive: dailyActive(byUser, days),
    signups,
    growth: runningTotal(signups, rows.length - newInRange, (n) => `${n} хүн`),
  };
}
