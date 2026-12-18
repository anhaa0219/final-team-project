'use server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/db';
import { userActivity } from '@/db/schema';

const UB_DAY = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Ulaanbaatar',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/**
 * Records that the signed-in user used the site today (once per day; repeats do nothing).
 * The user id comes from the session, never from the browser. True when today is recorded.
 */
export async function markActiveToday(): Promise<boolean> {
  const { userId } = await auth();
  if (!userId || !db) return false;
  try {
    await db
      .insert(userActivity)
      .values({ userId, day: UB_DAY.format(new Date()) })
      .onConflictDoNothing({ target: [userActivity.userId, userActivity.day] });
    return true;
  } catch (error) {
    console.error('markActiveToday failed', error);
    return false;
  }
}
