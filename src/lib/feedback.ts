'use server';
import { auth } from '@clerk/nextjs/server';
import { and, count, eq, gte } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { feedback } from '@/db/schema';

const FeedbackInput = z.object({
  message: z.string().trim().min(1).max(1000),
  pagePath: z.string().startsWith('/').max(200),
});

/** How many messages one user may send in the window below. */
const MAX_PER_WINDOW = 5;
const WINDOW_MS = 10 * 60_000;

export type FeedbackResult = { saved: boolean; message: string };

const refuse = (message: string): FeedbackResult => ({ saved: false, message });

/** Saves a signed-in user's message for the developers. The browser never sends a user id. */
export async function sendFeedback(input: unknown): Promise<FeedbackResult> {
  const parsed = FeedbackInput.safeParse(input);
  if (!parsed.success) return refuse('Мессеж хоосон эсвэл хэт урт байна.');
  const { userId } = await auth();
  if (!userId) return refuse('Санал илгээхийн тулд нэвтэрнэ үү.');
  if (!db) return refuse('Илгээж чадсангүй. Дахин оролдоно уу.');

  try {
    const since = new Date(Date.now() - WINDOW_MS);
    const [recent] = await db
      .select({ total: count() })
      .from(feedback)
      .where(and(eq(feedback.userId, userId), gte(feedback.createdAt, since)));
    if ((recent?.total ?? 0) >= MAX_PER_WINDOW) {
      return refuse('Хэт олон удаа илгээлээ. Түр хүлээгээд дахин оролдоно уу.');
    }
    await db.insert(feedback).values({ userId, ...parsed.data });
    return { saved: true, message: 'Баярлалаа! Таны санал хөгжүүлэгчдэд хүрлээ.' };
  } catch (error) {
    console.error('sendFeedback failed', error);
    return refuse('Илгээж чадсангүй. Дахин оролдоно уу.');
  }
}
