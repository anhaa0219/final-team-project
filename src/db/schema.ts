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
 * the checkout starts and set to `paid` only by the verified Wire.mn webhook, never the browser.
 * `access_until` null = access that does not run out.
 */
export const payments = pgTable(
  'payments',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull(),
    amountMnt: integer('amount_mnt').notNull(),
    status: text('status', { enum: ['pending', 'paid', 'failed', 'canceled'] })
      .notNull()
      .default('pending'),
    accessUntil: timestamp('access_until', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    paidAt: timestamp('paid_at', { withTimezone: true }),
  },
  (table) => [index('payments_user_id_idx').on(table.userId)],
);
