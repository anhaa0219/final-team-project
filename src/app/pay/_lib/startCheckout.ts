'use server';
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { getAccess } from '@/lib/access';
import { insertPending } from '@/lib/payments';
import { createCheckoutUrl, createIntent } from '@/lib/wire';

/** Wire's hosted checkout URL for a new 19 900₮ payment, or null if any step failed. */
async function openCheckout(userId: string): Promise<string | null> {
  try {
    const intent = await createIntent(userId);
    if (!(await insertPending(intent.id, userId))) return null;
    return await createCheckoutUrl(intent.id);
  } catch (error) {
    console.error('startCheckout failed', error);
    return null;
  }
}

/** "Wire-ээр төлөх": a pending row, then off to Wire's page. The user id comes from the session. */
export async function startCheckout(): Promise<void> {
  const { userId } = await auth();
  if (!userId) redirect('/');
  const access = await getAccess();
  if (access.kind === 'admin') redirect('/menu');
  if (access.kind === 'unknown') redirect('/pay?error=1');
  const url = await openCheckout(userId);
  redirect(url ?? '/pay?error=1');
}
