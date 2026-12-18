import 'server-only';
import { and, desc, eq, gt, inArray, max, notInArray, sql } from 'drizzle-orm';
import { db } from '@/db';
import { payments } from '@/db/schema';
import { buildChain } from '@/lib/accessRules';
import { giftId, isGift } from '@/lib/gift';
import { isTrustedSuccess } from '@/lib/paymentRules';
import { PRICE_MNT, RECHECK_WINDOW_MS } from '@/lib/pricing';
import {
  findChargeForIntent,
  getCharge,
  getIntent,
  type WireCharge,
  type WireIntent,
} from '@/lib/wire';
import type { PaymentStatus } from '@/types/payments';

// The `payments` table. A row changes state only from what our server reads from Wire, or from an
// admin's gift month (`gift_…` rows, see src/lib/gift.ts).
// Every change to a user's paid months runs under one per-user lock and rebuilds their chain.

type Db = NonNullable<typeof db>;
type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];

function requireDb(): Db {
  if (!db) throw new Error('DATABASE_URL is not set');
  return db;
}

/** Serialises every paid/refund change for one user until the transaction ends. */
async function lockUser(tx: Tx, userId: string): Promise<void> {
  await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${userId}))`);
}

/** Rebuilds `access_from`/`access_until` for all of the user's paid rows. */
async function recomputeChain(tx: Tx, userId: string): Promise<void> {
  const rows = await tx
    .select({ id: payments.id, paidAt: payments.paidAt })
    .from(payments)
    .where(and(eq(payments.userId, userId), eq(payments.status, 'paid')));
  const chain = buildChain(
    rows.flatMap((row) => (row.paidAt ? [{ id: row.id, paidAt: row.paidAt }] : [])),
  );
  for (const link of chain) {
    await tx
      .update(payments)
      .set({ accessFrom: link.accessFrom, accessUntil: link.accessUntil })
      .where(eq(payments.id, link.id));
  }
}

/** End of the user's paid months; null = none; undefined = the database could not be read. */
export async function latestAccessUntil(userId: string): Promise<Date | null | undefined> {
  if (!db) return undefined;
  try {
    const [row] = await db
      .select({ until: max(payments.accessUntil) })
      .from(payments)
      .where(and(eq(payments.userId, userId), eq(payments.status, 'paid')));
    return row?.until ?? null;
  } catch (error) {
    console.error('latestAccessUntil failed', error);
    return undefined;
  }
}

/** The `pending` row for a new checkout. False if it could not be saved. */
export async function insertPending(intentId: string, userId: string): Promise<boolean> {
  if (!db) return false;
  try {
    await db.insert(payments).values({ id: intentId, userId, amountMnt: PRICE_MNT });
    return true;
  } catch (error) {
    console.error('insertPending failed', error);
    return false;
  }
}

export type FinalizeResult = 'paid' | 'already' | 'rejected' | 'missing';

/**
 * Marks the intent's row paid and gives the user 30 more days. Safe to call any number of times
 * at once (webhook + return page + admin): only the first one changes anything. Throws on DB error.
 */
export async function finalizePayment(
  intent: WireIntent,
  chargeId: string | null,
): Promise<FinalizeResult> {
  const database = requireDb();
  const [row] = await database.select().from(payments).where(eq(payments.id, intent.id)).limit(1);
  if (!row) return 'missing';
  if (row.status === 'paid' || row.status === 'refunded') return 'already';
  if (!isTrustedSuccess(intent, row)) {
    console.error('finalizePayment: untrusted intent', {
      id: intent.id,
      status: intent.status,
      amount: intent.amount,
      currency: intent.currency,
      livemode: intent.livemode,
    });
    return 'rejected';
  }
  return database.transaction(async (tx) => {
    await lockUser(tx, row.userId);
    const updated = await tx
      .update(payments)
      .set({ status: 'paid', paidAt: sql`now()`, chargeId })
      .where(and(eq(payments.id, intent.id), notInArray(payments.status, ['paid', 'refunded'])))
      .returning({ id: payments.id });
    if (updated.length === 0) return 'already';
    await recomputeChain(tx, row.userId);
    return 'paid';
  });
}

/** A checkout that failed or was cancelled. Only a `pending` row changes. */
export async function markClosed(intentId: string, status: 'failed' | 'canceled'): Promise<void> {
  await requireDb()
    .update(payments)
    .set({ status })
    .where(and(eq(payments.id, intentId), eq(payments.status, 'pending')));
}

export type RefundRef = { intentId: string } | { chargeId: string };

/**
 * A refund (full or partial) cancels that payment's whole month; the user's later months move up.
 * Only a `paid` row changes. Throws on DB error.
 */
export async function markRefunded(
  ref: RefundRef,
  refundedMnt: number,
): Promise<'refunded' | 'already' | 'missing'> {
  const database = requireDb();
  const match =
    'intentId' in ref ? eq(payments.id, ref.intentId) : eq(payments.chargeId, ref.chargeId);
  const [row] = await database.select().from(payments).where(match).limit(1);
  if (!row) return 'missing';
  if (row.status === 'refunded') return 'already';
  if (row.status !== 'paid') return 'missing';
  return database.transaction(async (tx) => {
    await lockUser(tx, row.userId);
    const updated = await tx
      .update(payments)
      .set({
        status: 'refunded',
        refundedAt: sql`now()`,
        refundedMnt,
        accessFrom: null,
        accessUntil: null,
      })
      .where(and(eq(payments.id, row.id), eq(payments.status, 'paid')))
      .returning({ id: payments.id });
    if (updated.length === 0) return 'already';
    await recomputeChain(tx, row.userId);
    return 'refunded';
  });
}

async function statusOf(intentId: string): Promise<PaymentStatus | null> {
  const [row] = await requireDb()
    .select({ status: payments.status })
    .from(payments)
    .where(eq(payments.id, intentId))
    .limit(1);
  return row?.status ?? null;
}

async function succeededCharge(intentId: string): Promise<WireCharge | null> {
  try {
    return await findChargeForIntent(intentId);
  } catch (error) {
    console.error('succeededCharge failed', error);
    return null; // the payment still counts; the charge id is only needed to match refunds
  }
}

/**
 * Asks Wire about the intent and applies the answer: succeeded → paid, canceled → canceled.
 * Returns the row's status afterwards, or null when Wire or the database failed. Never throws.
 */
export async function reconcilePayment(intentId: string): Promise<PaymentStatus | null> {
  try {
    const intent = await getIntent(intentId);
    if (intent.status === 'succeeded') {
      const charge = await succeededCharge(intentId);
      await finalizePayment(intent, charge?.id ?? null);
    } else if (intent.status === 'canceled') {
      await markClosed(intentId, 'canceled');
    }
    return await statusOf(intentId);
  } catch (error) {
    console.error('reconcilePayment failed', error);
    return null;
  }
}

/** `reconcilePayment`, then also looks for a refund on a paid row (the admin "Wire-ээс шалгах"). */
export async function syncPayment(intentId: string): Promise<PaymentStatus | null> {
  const status = await reconcilePayment(intentId);
  if (status !== 'paid') return status;
  try {
    const [row] = await requireDb()
      .select({ chargeId: payments.chargeId })
      .from(payments)
      .where(eq(payments.id, intentId))
      .limit(1);
    const charge = row?.chargeId
      ? await getCharge(row.chargeId)
      : await findChargeForIntent(intentId);
    if (charge && charge.amount_refunded > 0) {
      await markRefunded({ intentId }, charge.amount_refunded);
    }
    return await statusOf(intentId);
  } catch (error) {
    console.error('syncPayment failed', error);
    return null;
  }
}

/** The user's newest pending or failed payment younger than 70 minutes: worth asking Wire about. */
export async function openPaymentId(userId: string, now: Date): Promise<string | null> {
  if (!db) return null;
  try {
    const [row] = await db
      .select({ id: payments.id })
      .from(payments)
      .where(
        and(
          eq(payments.userId, userId),
          inArray(payments.status, ['pending', 'failed']),
          gt(payments.createdAt, new Date(now.getTime() - RECHECK_WINDOW_MS)),
        ),
      )
      .orderBy(desc(payments.createdAt))
      .limit(1);
    return row?.id ?? null;
  } catch (error) {
    console.error('openPaymentId failed', error);
    return null;
  }
}

export type OwnPayment = { status: PaymentStatus; amountMnt: number; accessUntil: Date | null };

/** The payment if it is this user's; null = not theirs or no such payment; undefined = DB failed. */
export async function paymentForUser(
  intentId: string,
  userId: string,
): Promise<OwnPayment | null | undefined> {
  if (!db) return undefined;
  try {
    const [row] = await db
      .select({
        status: payments.status,
        amountMnt: payments.amountMnt,
        accessUntil: payments.accessUntil,
      })
      .from(payments)
      .where(and(eq(payments.id, intentId), eq(payments.userId, userId)))
      .limit(1);
    return row ?? null;
  } catch (error) {
    console.error('paymentForUser failed', error);
    return undefined;
  }
}

/** An admin's free month for the user: a 0₮ paid row, stacked onto the chain. Returns the new end. */
export async function grantGiftMonth(userId: string, adminId: string): Promise<Date | null> {
  const database = requireDb();
  const id = giftId(adminId, new Date());
  return database.transaction(async (tx) => {
    await lockUser(tx, userId);
    await tx
      .insert(payments)
      .values({ id, userId, amountMnt: 0, status: 'paid', paidAt: sql`now()` });
    await recomputeChain(tx, userId);
    const [row] = await tx
      .select({ until: max(payments.accessUntil) })
      .from(payments)
      .where(and(eq(payments.userId, userId), eq(payments.status, 'paid')));
    return row?.until ?? null;
  });
}

/** Takes back a gift given by mistake: the row is cancelled and the user's later months move up. */
export async function cancelGift(paymentId: string): Promise<'canceled' | 'missing'> {
  if (!isGift(paymentId)) return 'missing';
  const database = requireDb();
  const [row] = await database
    .select({ userId: payments.userId, status: payments.status })
    .from(payments)
    .where(eq(payments.id, paymentId))
    .limit(1);
  if (row?.status !== 'paid') return 'missing';
  return database.transaction(async (tx) => {
    await lockUser(tx, row.userId);
    const updated = await tx
      .update(payments)
      .set({ status: 'canceled', accessFrom: null, accessUntil: null })
      .where(and(eq(payments.id, paymentId), eq(payments.status, 'paid')))
      .returning({ id: payments.id });
    if (updated.length === 0) return 'missing';
    await recomputeChain(tx, row.userId);
    return 'canceled';
  });
}
