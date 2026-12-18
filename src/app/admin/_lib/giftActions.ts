'use server';
import { clerkClient } from '@clerk/nextjs/server';
import { z } from 'zod';
import { formatDay } from '@/lib/pricing';
import { cancelGift, grantGiftMonth } from '@/lib/payments';
import { CLERK_TIMEOUT_MS, withTimeout } from '@/lib/timeout';
import { currentAdminId } from './currentAdminId';

const UserId = z.string().regex(/^user_[A-Za-z0-9]+$/);
const GiftId = z.string().regex(/^gift_\d+_user_[A-Za-z0-9]+$/);

export type GiftResult = { ok: boolean; label: string };

const NO_RIGHT: GiftResult = { ok: false, label: 'Эрхгүй.' };

/** True when Clerk knows this user and they are not an admin (admins already have everything). */
async function isGiftable(userId: string): Promise<boolean> {
  const client = await clerkClient();
  const user = await withTimeout(client.users.getUser(userId), CLERK_TIMEOUT_MS, 'Clerk getUser');
  return user.publicMetadata.role !== 'admin';
}

/** "+1 сар": one free month for the user, stacked after their current month. Admins only. */
export async function giveGiftMonth(input: unknown): Promise<GiftResult> {
  const adminId = await currentAdminId();
  if (!adminId) return NO_RIGHT;
  const parsed = UserId.safeParse(input);
  if (!parsed.success) return { ok: false, label: 'Буруу хэрэглэгч.' };
  try {
    if (!(await isGiftable(parsed.data))) return { ok: false, label: 'Админд өгөх шаардлагагүй.' };
    const until = await grantGiftMonth(parsed.data, adminId);
    return { ok: true, label: until ? `Өгсөн. ${formatDay(until)} хүртэл.` : 'Өгсөн.' };
  } catch (error) {
    console.error('giveGiftMonth failed', error);
    return { ok: false, label: 'Өгч чадсангүй. Дахин оролдоно уу.' };
  }
}

/** "Бэлэг цуцлах": takes back a gift month given by mistake. Admins only. */
export async function takeBackGift(input: unknown): Promise<GiftResult> {
  if (!(await currentAdminId())) return NO_RIGHT;
  const parsed = GiftId.safeParse(input);
  if (!parsed.success) return { ok: false, label: 'Буруу id.' };
  try {
    const result = await cancelGift(parsed.data);
    if (result === 'missing') return { ok: false, label: 'Аль хэдийн цуцлагдсан.' };
    return { ok: true, label: 'Цуцалсан.' };
  } catch (error) {
    console.error('takeBackGift failed', error);
    return { ok: false, label: 'Цуцалж чадсангүй. Дахин оролдоно уу.' };
  }
}
