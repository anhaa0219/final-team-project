import 'server-only';
import { clerkClient } from '@clerk/nextjs/server';
import { count, desc } from 'drizzle-orm';
import { db } from '@/db';
import { feedback, lessonProgress, payments } from '@/db/schema';
import { CLERK_TIMEOUT_MS, withTimeout } from '@/lib/timeout';
import { type FeedbackRow, type FeedbackView, feedbackViews } from './feedbackViews';
import { readAllPages } from './readAllPages';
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

/** The most users Clerk returns at once. */
const USERS_PER_PAGE = 500;
/** Newest feedback messages shown (sending is limited to 5 per user per 10 minutes). */
const FEEDBACK_SHOWN = 500;

export type AdminData = {
  rows: UserRow[];
  payments: PaymentView[];
  feedback: FeedbackView[];
  stats: AdminStats;
  notices: string[];
  now: Date;
};

/** Everyone who ever signed up, newest first. */
async function loadUsers(notices: string[]): Promise<AdminUser[]> {
  try {
    const client = await clerkClient();
    const users = await readAllPages(async (startingAfter) => {
      const page = client.users.getUserListWithoutCount({
        limit: USERS_PER_PAGE,
        orderBy: '-created_at',
        startingAfter,
      });
      const { data } = await withTimeout(page, CLERK_TIMEOUT_MS, 'Clerk user list');
      return data;
    }, USERS_PER_PAGE);
    return users.map((user) => ({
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

async function loadFeedback(notices: string[]): Promise<FeedbackRow[]> {
  if (!db) return [];
  try {
    return await db
      .select({
        id: feedback.id,
        userId: feedback.userId,
        message: feedback.message,
        pagePath: feedback.pagePath,
        createdAt: feedback.createdAt,
      })
      .from(feedback)
      .orderBy(desc(feedback.createdAt))
      .limit(FEEDBACK_SHOWN);
  } catch (error) {
    console.error('admin: feedback failed', error);
    notices.push('Санал хүсэлтийг уншиж чадсангүй. Дахин оролдоно уу.');
    return [];
  }
}

/** Everything the admin page shows. Never throws: a failing service adds a notice instead. */
export async function loadAdminData(): Promise<AdminData> {
  const notices: string[] = [];
  if (!db) notices.push('Мэдээллийн сан холбогдоогүй (DATABASE_URL).');
  const [users, lessons, paymentRows, feedbackRows] = await Promise.all([
    loadUsers(notices),
    loadLessons(notices),
    loadPayments(notices),
    loadFeedback(notices),
  ]);
  const now = new Date();
  const rows = buildRows(users, lessons, paymentRows, now);
  return {
    rows,
    payments: paymentViews(paymentRows, users),
    feedback: feedbackViews(feedbackRows, users),
    stats: summarize(rows, paymentRows, now),
    notices,
    now,
  };
}
