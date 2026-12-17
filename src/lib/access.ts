import 'server-only';
import { auth, currentUser } from '@clerk/nextjs/server';
import { connection } from 'next/server';
import { cache } from 'react';
import { type Access, decideAccess } from '@/lib/accessRules';
import { latestAccessUntil, openPaymentId, reconcilePayment } from '@/lib/payments';
import { CLERK_TIMEOUT_MS, withTimeout } from '@/lib/timeout';

export type { Access } from '@/lib/accessRules';

async function readIsAdmin(): Promise<boolean | null> {
  try {
    const user = await withTimeout(currentUser(), CLERK_TIMEOUT_MS, 'Clerk currentUser');
    return user?.publicMetadata.role === 'admin';
  } catch (error) {
    console.error('getAccess: Clerk failed', error);
    return null;
  }
}

/**
 * The one server-side lock for paid content: admin, paid (until when), free or unknown (a service
 * failed: show "try again", never /pay and never the content). Every locked page, server action
 * and question hand-off asks this. Once per request.
 */
export const getAccess = cache(async (): Promise<Access> => {
  // Wait for the real request before any network call: a fetch started while Next prerenders the
  // page is cancelled when the prerender ends, and the access check would never finish.
  await connection();
  const { userId } = await auth();
  if (!userId) return { kind: 'free' };
  const [isAdmin, latestUntil] = await Promise.all([readIsAdmin(), latestAccessUntil(userId)]);
  const access = decideAccess({ isAdmin, latestUntil, now: new Date() });
  if (access.kind !== 'free') return access;

  // Just paid but the webhook has not arrived yet? Ask Wire about a recent open checkout.
  const openId = await openPaymentId(userId, new Date());
  if (!openId || (await reconcilePayment(openId)) !== 'paid') return access;
  return decideAccess({ isAdmin, latestUntil: await latestAccessUntil(userId), now: new Date() });
});
