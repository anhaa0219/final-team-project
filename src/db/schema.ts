import {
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
);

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
});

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
);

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
);
