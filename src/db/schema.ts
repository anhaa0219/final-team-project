import {
  date,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

/** One row per lesson a user has passed. Unlocking is derived from these rows. */
export const lessonProgress = pgTable(
  'lesson_progress',
  {
    userId: text('user_id').notNull(),
    lessonNumber: integer('lesson_number').notNull(),
    bestTimeMs: integer('best_time_ms').notNull(),
    passedAt: timestamp('passed_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.lessonNumber] })],
).enableRLS();

/**
 * The 800-question practice: one row per question a user has answered right (in a topic or "all
 * topics", never in the 20-question exam). A wrong answer later does not remove it.
 */
export const questionProgress = pgTable(
  'question_progress',
  {
    userId: text('user_id').notNull(),
    questionId: text('question_id').notNull(),
    solvedAt: timestamp('solved_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.questionId] })],
).enableRLS();

/** The 800 test questions. Filled by the import pipeline (not in this PR). */
export const questions = pgTable('questions', {
  id: serial('id').primaryKey(),
  number: integer('number').notNull().unique(),
  category: integer('category').notNull(),
  text: text('text').notNull(),
  imageUrl: text('image_url'),
  options: jsonb('options').$type<string[]>().notNull(),
  correctIndex: integer('correct_index').notNull(),
  sourceUrl: text('source_url').notNull(),
}).enableRLS();

/**
 * One Wire.mn payment per row; `id` is Wire's PaymentIntent id (`pi_…`). Created as `pending` when
 * the checkout starts and set to `paid` only after our server reads Wire's API (webhook, return page,
 * pending re-check or the admin re-check), never from the browser. A paid row buys 30 days:
 * `access_from`..`access_until`, recomputed for the user's whole chain on every payment and refund.
 * A refunded row (full or partial) gives no access.
 */
export const payments = pgTable(
  'payments',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull(),
    amountMnt: integer('amount_mnt').notNull(),
    status: text('status', { enum: ['pending', 'paid', 'failed', 'canceled', 'refunded'] })
      .notNull()
      .default('pending'),
    chargeId: text('charge_id').unique(),
    accessFrom: timestamp('access_from', { withTimezone: true }),
    accessUntil: timestamp('access_until', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    paidAt: timestamp('paid_at', { withTimezone: true }),
    refundedAt: timestamp('refunded_at', { withTimezone: true }),
    refundedMnt: integer('refunded_mnt'),
  },
  (table) => [index('payments_user_id_idx').on(table.userId)],
).enableRLS();

/** A message a signed-in user sent to the developers from the "Санал хүсэлт" button. */
export const feedback = pgTable(
  'feedback',
  {
    id: serial('id').primaryKey(),
    userId: text('user_id').notNull(),
    message: text('message').notNull(),
    pagePath: text('page_path').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('feedback_user_created_idx').on(table.userId, table.createdAt)],
).enableRLS();

/**
 * One row per user per day they opened the site (Ulaanbaatar date), written once a day by the
 * browser ping in the root layout. The admin page counts daily active users from it.
 */
export const userActivity = pgTable(
  'user_activity',
  {
    userId: text('user_id').notNull(),
    day: date('day', { mode: 'string' }).notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.day] }),
    index('user_activity_day_idx').on(table.day),
  ],
).enableRLS();

/**
 * The one-time "Түвшин тогтоох тест" a free user must finish before the rest of the site: the name,
 * phone, age and place (province = Улаанбаатар or aimag, district = düüreg or sum) they gave, the 20
 * questions picked for them, and the score. `correct` null = not finished. Age and place are null for
 * tests started before they were asked.
 */
export const placementTests = pgTable('placement_tests', {
  userId: text('user_id').primaryKey(),
  name: text('name').notNull(),
  phone: text('phone').notNull(),
  age: integer('age'),
  province: text('province'),
  district: text('district'),
  questionIds: jsonb('question_ids').$type<string[]>().notNull(),
  correct: integer('correct'),
  startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
  finishedAt: timestamp('finished_at', { withTimezone: true }),
}).enableRLS();
