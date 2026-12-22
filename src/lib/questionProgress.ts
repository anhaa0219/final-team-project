import 'server-only';
import { eq } from 'drizzle-orm';
import { connection } from 'next/server';
import { db } from '@/db';
import { questionProgress } from '@/db/schema';

/** Ids of the questions the user has answered right. Empty set if the database is down. */
export async function getSolvedQuestions(userId: string): Promise<Set<string>> {
  await connection(); // only during the real request, never while Next prerenders the page
  if (!db) return new Set();
  try {
    const rows = await db
      .select({ questionId: questionProgress.questionId })
      .from(questionProgress)
      .where(eq(questionProgress.userId, userId));
    return new Set(rows.map((row) => row.questionId));
  } catch (error) {
    console.error('getSolvedQuestions failed', error);
    return new Set();
  }
}

/** Marks a question solved; a second right answer keeps the first date. False if not saved. */
export async function saveSolvedQuestion(userId: string, questionId: string): Promise<boolean> {
  if (!db) return false;
  try {
    await db.insert(questionProgress).values({ userId, questionId }).onConflictDoNothing();
    return true;
  } catch (error) {
    console.error('saveSolvedQuestion failed', error);
    return false;
  }
}
