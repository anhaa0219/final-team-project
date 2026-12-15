import 'server-only';
import { clerkClient } from '@clerk/nextjs/server';
import { count } from 'drizzle-orm';
import { db } from '@/db';
import { lessonProgress, payments } from '@/db/schema';
import {
  type AdminStats,
  type AdminUser,
  buildRows,
  type PaymentRow,
  type PaymentView,
  paymentViews,
  summarize,
  type UserRow,
} from './summary';

/** Newest first; Clerk returns at most 500 per page, 100 keeps the page quick. */
const USER_LIMIT = 100;

export type AdminData = {
  rows: UserRow[];
  payments: PaymentView[];
  stats: AdminStats;
  notices: string[];
  now: Date;
};

async function loadUsers(notices: string[]): Promise<AdminUser[]> {
  try {
    const client = await clerkClient();
    const { data } = await client.users.getUserList({ limit: USER_LIMIT, orderBy: '-created_at' });
    if (data.length === USER_LIMIT) notices.push(`Зөвхөн хамгийн сүүлийн ${USER_LIMIT} хэрэглэгч.`);
    return data.map((user) => ({
      id: user.id,
      name: user.fullName || user.username || '—',
      email: user.primaryEmailAddress?.emailAddress ?? null,
      createdAt: user.createdAt,
      lastActiveAt: user.lastActiveAt,
      isAdmin: user.publicMetadata.role === 'admin',
    }));
  } catch (error) {
    console.error('admin: Clerk user list failed', error);
    notices.push('Clerk-ээс хэрэглэгчдийг уншиж чадсангүй. Дахин оролдоно уу.');
    return [];
  }
}

async function loadLessons(notices: string[]): Promise<Map<string, number>> {
  if (!db) return new Map();
  try {
    const rows = await db
      .select({ userId: lessonProgress.userId, passed: count() })
      .from(lessonProgress)
      .groupBy(lessonProgress.userId);
    return new Map(rows.map((row) => [row.userId, row.passed]));
  } catch (error) {
    console.error('admin: lesson counts failed', error);
    notices.push('Хичээлийн ахицыг уншиж чадсангүй.');
    return new Map();
  }
}

async function loadPayments(notices: string[]): Promise<PaymentRow[]> {
  if (!db) return [];
  try {
    return await db
      .select({
        id: payments.id,
        userId: payments.userId,
        amountMnt: payments.amountMnt,
        status: payments.status,
        createdAt: payments.createdAt,
        paidAt: payments.paidAt,
        accessFrom: payments.accessFrom,
        accessUntil: payments.accessUntil,
        refundedAt: payments.refundedAt,
        refundedMnt: payments.refundedMnt,
        chargeId: payments.chargeId,
      })
      .from(payments);
  } catch (error) {
    console.error('admin: payments failed', error);
    notices.push('Төлбөрийн хүснэгт уншигдсангүй (drizzle-kit push хийгдээгүй байж магадгүй).');
    return [];
  }
}

/** Everything the admin page shows. Never throws: a failing service adds a notice instead. */
export async function loadAdminData(): Promise<AdminData> {
  const notices: string[] = [];
  if (!db) notices.push('Мэдээллийн сан холбогдоогүй (DATABASE_URL).');
  const [users, lessons, paymentRows] = await Promise.all([
    loadUsers(notices),
    loadLessons(notices),
    loadPayments(notices),
  ]);
  const now = new Date();
  const rows = buildRows(users, lessons, paymentRows, now);
  return {
    rows,
    payments: paymentViews(paymentRows, users),
    stats: summarize(rows, paymentRows, now),
    notices,
    now,
  };
}
