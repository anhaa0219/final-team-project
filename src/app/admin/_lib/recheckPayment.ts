'use server';
import { currentUser } from '@clerk/nextjs/server';
import { z } from 'zod';
import { syncPayment } from '@/lib/payments';
import { CLERK_TIMEOUT_MS, withTimeout } from '@/lib/timeout';
import { PAYMENT_STATUS } from './labels';

const IntentId = z.string().regex(/^pi_[A-Za-z0-9_]+$/);

export type RecheckResult = { ok: boolean; label: string };

async function isAdmin(): Promise<boolean> {
  try {
    const user = await withTimeout(currentUser(), CLERK_TIMEOUT_MS, 'Clerk currentUser');
    return user?.publicMetadata.role === 'admin';
  } catch (error) {
    console.error('recheckPayment: Clerk failed', error);
    return false;
  }
}

/** "Wire-ээс шалгах": re-reads the payment and its charge from Wire (status, refund). Admins only. */
export async function recheckPayment(input: unknown): Promise<RecheckResult> {
  if (!(await isAdmin())) return { ok: false, label: 'Эрхгүй.' };
  const parsed = IntentId.safeParse(input);
  if (!parsed.success) return { ok: false, label: 'Буруу id.' };
  const status = await syncPayment(parsed.data);
  if (!status) return { ok: false, label: 'Шалгаж чадсангүй. Дахин оролдоно уу.' };
  return { ok: true, label: PAYMENT_STATUS[status].label };
}
