'use server';
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { getAccess } from '@/lib/access';
import { insertPending } from '@/lib/payments';
import { confirmIntent, createCheckoutUrl, createIntent } from '@/lib/wire';

/**
 * Where to send the user for a new 19 900₮ payment, or null if any step failed: our own page with
 * the QPay QR and bank apps, or Wire's hosted page if the QPay invoice could not be opened.
 */
async function openCheckout(userId: string): Promise<string | null> {
  try {
    const intent = await createIntent(userId);
    if (!(await insertPending(intent.id, userId))) return null;
    try {
      await confirmIntent(intent.id);
      return `/pay/done?payment=${encodeURIComponent(intent.id)}`;
    } catch (error) {
      console.error('confirmIntent failed, using hosted checkout', error);
      return await createCheckoutUrl(intent.id);
    }
  } catch (error) {
    console.error('startCheckout failed', error);
    return null;
  }
}

/** "Төлбөр төлөх": a pending row, then the QR page. The user id comes from the session. */
export async function startCheckout(): Promise<void> {
  const { userId } = await auth();
  if (!userId) redirect('/');
  const access = await getAccess();
  if (access.kind === 'admin') redirect('/menu');
  if (access.kind === 'unknown') redirect('/pay?error=1');
  const url = await openCheckout(userId);
  redirect(url ?? '/pay?error=1');
}
