import 'server-only';
import { currentUser } from '@clerk/nextjs/server';
import { CLERK_TIMEOUT_MS, withTimeout } from '@/lib/timeout';

/** The signed-in admin's Clerk id, or null for anyone else (and when Clerk does not answer). */
export async function currentAdminId(): Promise<string | null> {
  try {
    const user = await withTimeout(currentUser(), CLERK_TIMEOUT_MS, 'Clerk currentUser');
    return user?.publicMetadata.role === 'admin' ? user.id : null;
  } catch (error) {
    console.error('currentAdminId: Clerk failed', error);
    return null;
  }
}
