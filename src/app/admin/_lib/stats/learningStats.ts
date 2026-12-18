import { CHAPTERS } from '@/lib/levels';
import type { UserRow } from '../summary';
import { dayKey, lastDays, perDay, type Point } from './days';

/** One row of `lesson_progress`: the first time a user passed a level. */
export type PassRow = { userId: string; lessonNumber: number; passedAt: Date };

export type LearningStats = {
  totalPasses: number;
  /** Users who passed at least one level. */
  learners: number;
  avgPerLearner: number;
  passesDaily: Point[];
  learnersDaily: Point[];
  /** Users by how many levels they have passed. */
  depth: Point[];
  /** Per chapter, users who passed at least one of its levels. */
  chapters: Point[];
};

/** Level numbers are `chapter * 1000 + position`; the five intro lessons are 1..5 (chapter 0). */
const chapterOf = (lessonNumber: number) => Math.floor(lessonNumber / 1000);

const DEPTH: { label: string; min: number; max: number }[] = [
  { label: '0', min: 0, max: 0 },
  { label: '1', min: 1, max: 1 },
  { label: '2–5', min: 2, max: 5 },
  { label: '6–20', min: 6, max: 20 },
  { label: '21–50', min: 21, max: 50 },
  { label: '51+', min: 51, max: Number.POSITIVE_INFINITY },
];

function distinctUsersPerDay(passes: PassRow[], days: string[]): Point[] {
  const seen = new Set<string>();
  const unique = passes.filter((pass) => {
    const key = `${pass.userId}|${dayKey(pass.passedAt)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return perDay(
    unique.map((pass) => ({ at: pass.passedAt })),
    days,
    (n) => `${n} хүн тоглосон`,
  );
}

/** How far people get in the simulation. `rows` and `passes` have no admins. */
export function learningStats(
  rows: UserRow[],
  passes: PassRow[],
  now: Date,
  rangeDays: number,
): LearningStats {
  const days = lastDays(now, rangeDays);
  const learners = rows.filter((row) => row.lessonsPassed > 0).length;
  const byChapter = new Map<number, Set<string>>();
  for (const pass of passes) {
    const chapter = chapterOf(pass.lessonNumber);
    byChapter.set(chapter, (byChapter.get(chapter) ?? new Set()).add(pass.userId));
  }
  return {
    totalPasses: passes.length,
    learners,
    avgPerLearner: learners === 0 ? 0 : Math.round((passes.length / learners) * 10) / 10,
    passesDaily: perDay(
      passes.map((pass) => ({ at: pass.passedAt })),
      days,
      (n) => `${n} түвшин`,
    ),
    learnersDaily: distinctUsersPerDay(passes, days),
    depth: DEPTH.map((bucket) => {
      const value = rows.filter(
        (row) => row.lessonsPassed >= bucket.min && row.lessonsPassed <= bucket.max,
      ).length;
      return {
        key: bucket.label,
        label: bucket.label,
        value,
        tip: `${bucket.label} түвшин · ${value} хүн`,
      };
    }),
    chapters: CHAPTERS.map((chapter) => {
      const value = byChapter.get(chapter.index)?.size ?? 0;
      const label = `${chapter.index}. ${chapter.title}`;
      return {
        key: label,
        label,
        value,
        tip: `${chapter.title} · ${value} хүн`,
      };
    }),
  };
}
