import 'server-only';
import { auth } from '@clerk/nextjs/server';
import { eq } from 'drizzle-orm';
import { cache } from 'react';
import { db } from '@/db';
import { placementTests } from '@/db/schema';
import { getAccess } from '@/lib/access';

export type PlacementRow = typeof placementTests.$inferSelect;

/** The user's placement test: null = never started, undefined = the database failed. */
export async function readPlacement(userId: string): Promise<PlacementRow | null | undefined> {
  if (!db) return undefined;
  try {
    const [row] = await db.select().from(placementTests).where(eq(placementTests.userId, userId));
    return row ?? null;
  } catch (error) {
    console.error('readPlacement failed', error);
    return undefined;
  }
}

/**
 * True for a free user who has not finished the placement test yet. Paid users, admins, a failed
 * access check or a failed database never get sent to it: nobody is locked out by an outage.
 */
export const needsPlacement = cache(async (): Promise<boolean> => {
  const access = await getAccess();
  if (access.kind !== 'free') return false;
  const { userId } = await auth();
  if (!userId) return false;
  const row = await readPlacement(userId);
  if (row === undefined) return false;
  return row === null || row.correct === null;
});
