import 'server-only';
import { createClerkClient } from '@clerk/nextjs/server';
import { cacheLife } from 'next/cache';
import { CLERK_TIMEOUT_MS, withTimeout } from '@/lib/timeout';

/**
 * How many people have ever signed up (Clerk keeps the accounts, the database has no user table).
 * Asked at most every 10 minutes, not on every visit. Null when Clerk cannot answer: then it is
 * tried again within a minute. `clerkClient()` reads request headers, which a cache may not do,
 * so this builds its own client from the secret key.
 */
export async function getDriverCount(): Promise<number | null> {
  'use cache';
  const secretKey = process.env.CLERK_SECRET_KEY;
  try {
    if (!secretKey) throw new Error('CLERK_SECRET_KEY is not set');
    const users = createClerkClient({ secretKey }).users;
    const count = await withTimeout(users.getCount(), CLERK_TIMEOUT_MS, 'Clerk user count');
    cacheLife({ stale: 300, revalidate: 600, expire: 86_400 });
    return count;
  } catch (error) {
    console.error('getDriverCount failed', error);
    cacheLife('seconds');
    return null;
  }
}
