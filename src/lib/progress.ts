import 'server-only';
import { and, eq, sql } from 'drizzle-orm';
import { connection } from 'next/server';
import { db } from '@/db';
import { lessonProgress } from '@/db/schema';

/** Lesson numbers the user has passed. Empty set if the database is down or not configured. */
export async function getPassedLessons(userId: string): Promise<Set<number>> {
  await connection(); // only during the real request, never while Next prerenders the page
  if (!db) return new Set();
  try {
    const rows = await db
      .select({ lessonNumber: lessonProgress.lessonNumber })
      .from(lessonProgress)
      .where(eq(lessonProgress.userId, userId));
    return new Set(rows.map((row) => row.lessonNumber));
  } catch (error) {
    console.error('getPassedLessons failed', error);
    return new Set();
  }
}

export async function hasPassed(userId: string, lessonNumber: number): Promise<boolean> {
  await connection();
  if (!db) return false;
  try {
    const rows = await db
      .select({ lessonNumber: lessonProgress.lessonNumber })
      .from(lessonProgress)
      .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.lessonNumber, lessonNumber)))
      .limit(1);
    return rows.length > 0;
  } catch (error) {
    console.error('hasPassed failed', error);
    return false;
  }
}

/** Saves a pass and keeps the best (lowest) time. Returns false if it could not be saved. */
export async function savePass(
  userId: string,
  lessonNumber: number,
  timeMs: number,
): Promise<boolean> {
  if (!db) return false;
  try {
    await db
      .insert(lessonProgress)
      .values({ userId, lessonNumber, bestTimeMs: timeMs })
      .onConflictDoUpdate({
        target: [lessonProgress.userId, lessonProgress.lessonNumber],
        set: { bestTimeMs: sql`least(${lessonProgress.bestTimeMs}, ${timeMs})` },
      });
    return true;
  } catch (error) {
    console.error('savePass failed', error);
    return false;
  }
}
