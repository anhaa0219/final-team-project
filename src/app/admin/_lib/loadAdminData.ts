import 'server-only';
import { clerkClient } from '@clerk/nextjs/server';
import { count, desc, gte } from 'drizzle-orm';
import { db } from '@/db';
import { DAY_MS } from '@/lib/pricing';
import {
  feedback,
  lessonProgress,
  payments,
  placementTests,
  questionProgress,
  userActivity,
} from '@/db/schema';
import { CLERK_TIMEOUT_MS, withTimeout } from '@/lib/timeout';
import { type FeedbackRow, type FeedbackView, feedbackViews } from './feedbackViews';
import { readAllPages } from './readAllPages';
import type { ActivityRow } from './stats/activeDays';
import { dayKey } from './stats/days';
import type { PassRow } from './stats/learningStats';
import type { PlacementRow } from './stats/placementStats';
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
  /** Every first-time level pass (for the learning charts). */
  passes: PassRow[];
  /** Recorded daily visits of the last 90 days. */
  visits: ActivityRow[];
  /** Every started placement test. */
  placements: PlacementRow[];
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

/** Every level pass. One row per user and level, so a few thousand rows at most for now. */
async function loadPasses(notices: string[]): Promise<PassRow[]> {
  if (!db) return [];
  try {
    return await db
      .select({
        userId: lessonProgress.userId,
        lessonNumber: lessonProgress.lessonNumber,
        passedAt: lessonProgress.passedAt,
      })
      .from(lessonProgress);
  } catch (error) {
    console.error('admin: lesson passes failed', error);
    notices.push('Хичээлийн ахицыг уншиж чадсангүй.');
    return [];
  }
}

/** The longest range the stats offer. */
const VISIT_DAYS = 90;

/** Daily visits since 90 days ago. Before the table exists (no `drizzle-kit push` yet): a notice. */
async function loadVisits(notices: string[], now: Date): Promise<ActivityRow[]> {
  if (!db) return [];
  try {
    const since = dayKey(now.getTime() - VISIT_DAYS * DAY_MS);
    return await db
      .select({ userId: userActivity.userId, day: userActivity.day })
      .from(userActivity)
      .where(gte(userActivity.day, since));
  } catch (error) {
    console.error('admin: user activity failed', error);
    notices.push(
      'Өдөр бүрийн идэвхийн хүснэгт уншигдсангүй (drizzle-kit push хийгдээгүй байж магадгүй).',
    );
    return [];
  }
}

/** How many of the 800 questions each user has answered right. Counted in the database. */
async function loadSolvedCounts(notices: string[]): Promise<Map<string, number>> {
  if (!db) return new Map();
  try {
    const rows = await db
      .select({ userId: questionProgress.userId, solved: count() })
      .from(questionProgress)
      .groupBy(questionProgress.userId);
    return new Map(rows.map((row) => [row.userId, row.solved]));
  } catch (error) {
    console.error('admin: question progress failed', error);
    notices.push('800 тестийн ахицыг уншиж чадсангүй.');
    return new Map();
  }
}

function passesPerUser(passes: PassRow[]): Map<string, number> {
  const perUser = new Map<string, number>();
  for (const pass of passes) perUser.set(pass.userId, (perUser.get(pass.userId) ?? 0) + 1);
  return perUser;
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

async function loadPlacements(notices: string[]): Promise<PlacementRow[]> {
  if (!db) return [];
  try {
    return await db
      .select({
        userId: placementTests.userId,
        name: placementTests.name,
        phone: placementTests.phone,
        age: placementTests.age,
        province: placementTests.province,
        district: placementTests.district,
        correct: placementTests.correct,
        startedAt: placementTests.startedAt,
        finishedAt: placementTests.finishedAt,
      })
      .from(placementTests);
  } catch (error) {
    console.error('admin: placement tests failed', error);
    notices.push('Түвшин тогтоох тестийн хүснэгт уншигдсангүй.');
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
  const now = new Date();
  const [users, passes, solved, paymentRows, feedbackRows, visits, placements] = await Promise.all([
    loadUsers(notices),
    loadPasses(notices),
    loadSolvedCounts(notices),
    loadPayments(notices),
    loadFeedback(notices),
    loadVisits(notices, now),
    loadPlacements(notices),
  ]);
  const rows = buildRows(users, passesPerUser(passes), solved, paymentRows, now);
  return {
    rows,
    payments: paymentViews(paymentRows, users),
    feedback: feedbackViews(feedbackRows, users),
    passes,
    visits,
    placements,
    stats: summarize(rows, paymentRows, now),
    notices,
    now,
  };
}
