import { isGift } from '@/lib/gift';
import { NEAR_SCORE, PASS_SCORE, PLACEMENT_SIZE, gradePlacement } from '@/lib/placementRules';
import type { PaymentRow, UserRow } from '../summary';
import { CATEGORY } from './colors';
import type { Point } from './days';
import type { Part } from './parts';

/** One row of `placement_tests` (the questions are left out). */
export type PlacementRow = {
  userId: string;
  name: string;
  phone: string;
  /** Null for tests started before age and place were asked. */
  age: number | null;
  province: string | null;
  district: string | null;
  correct: number | null;
  startedAt: Date;
  finishedAt: Date | null;
};

export type Level = 'passed' | 'near' | 'low' | 'unfinished';

/**
 * Validated with the dataviz palette script on the admin surface #17181b (all pairs PASS):
 * green/yellow could not be told apart with colour blindness, so "passed" is blue.
 */
export const LEVELS: Record<Level, { label: string; color: string }> = {
  passed: { label: `Тэнцсэн (${PASS_SCORE}–${PLACEMENT_SIZE})`, color: CATEGORY.blue },
  near: { label: `Ойрхон (${NEAR_SCORE}–${PASS_SCORE - 1})`, color: CATEGORY.yellow },
  low: { label: `Сул (0–${NEAR_SCORE - 1})`, color: CATEGORY.magenta },
  unfinished: { label: 'Дуусгаагүй', color: CATEGORY.gray },
};

const LEVEL_ORDER: Level[] = ['passed', 'near', 'low', 'unfinished'];

/** One person as the admin list shows them. */
export type PlacementPerson = PlacementRow & {
  level: Level;
  accountName: string | null;
  email: string | null;
  /** Bought a month (not a gift) after finishing the test. */
  paidAfter: boolean;
};

export type LevelConversion = { level: Level; paid: number; total: number };

export type PlacementStats = {
  people: PlacementPerson[];
  finished: number;
  unfinished: number;
  /** Average score of the finished tests, null when none. */
  average: number | null;
  passed: number;
  paidAfter: number;
  levels: Part[];
  /** How many got each score 0–20, coloured by level. */
  spread: Point[];
  spreadColors: string[];
  conversion: LevelConversion[];
};

const levelOf = (correct: number | null): Level =>
  correct === null ? 'unfinished' : gradePlacement(correct);

/** When each user bought a month (paid, not a gift). */
function paidDatesByUser(payments: PaymentRow[]): Map<string, Date[]> {
  const byUser = new Map<string, Date[]>();
  for (const payment of payments) {
    if (payment.status !== 'paid' || !payment.paidAt || isGift(payment.id)) continue;
    byUser.set(payment.userId, [...(byUser.get(payment.userId) ?? []), payment.paidAt]);
  }
  return byUser;
}

/** Everything the "Түвшин тест" view shows. Admins are left out. */
export function placementStats(
  rows: UserRow[],
  placements: PlacementRow[],
  payments: PaymentRow[],
): PlacementStats {
  const users = new Map(rows.map((row) => [row.id, row]));
  const paidDates = paidDatesByUser(payments);
  const people = placements
    .filter((row) => !users.get(row.userId)?.isAdmin)
    .map((row): PlacementPerson => {
      const user = users.get(row.userId);
      const finishedAt = row.finishedAt;
      const paidAfter =
        finishedAt !== null &&
        (paidDates.get(row.userId) ?? []).some((paidAt) => paidAt >= finishedAt);
      return {
        ...row,
        level: levelOf(row.correct),
        accountName: user?.name ?? null,
        email: user?.email ?? null,
        paidAfter,
      };
    })
    .sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime());

  const scores = people.flatMap((person) => (person.correct === null ? [] : [person.correct]));
  const count = (level: Level) => people.filter((person) => person.level === level).length;
  const spread = Array.from({ length: PLACEMENT_SIZE + 1 }, (_, score): Point => {
    const value = scores.filter((correct) => correct === score).length;
    return {
      key: String(score),
      label: String(score),
      value,
      tip: `${score}/20 оноо: ${value} хүн`,
    };
  });

  return {
    people,
    finished: scores.length,
    unfinished: count('unfinished'),
    average: scores.length === 0 ? null : scores.reduce((sum, n) => sum + n, 0) / scores.length,
    passed: count('passed'),
    paidAfter: people.filter((person) => person.paidAfter).length,
    levels: LEVEL_ORDER.map((level) => ({ key: level, ...LEVELS[level], value: count(level) })),
    spread,
    spreadColors: spread.map((_, score) => LEVELS[gradePlacement(score)].color),
    conversion: (['passed', 'near', 'low'] as const).map((level) => {
      const group = people.filter((person) => person.level === level);
      return {
        level,
        paid: group.filter((person) => person.paidAfter).length,
        total: group.length,
      };
    }),
  };
}
