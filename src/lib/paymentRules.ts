// Pure checks on what Wire tells us. The database side is src/lib/payments.ts.
import type { WireIntent } from '@/lib/wire';

/**
 * Only a live, succeeded MNT intent made for this row's user, for the amount the row was opened
 * with, may mark the row paid. The row keeps its own amount, so a price change never strands an
 * invoice that was opened before it.
 * Anything else (a test intent, another amount, another user) is refused.
 */
export function isTrustedSuccess(
  intent: WireIntent,
  row: { userId: string; amountMnt: number },
): boolean {
  return (
    intent.status === 'succeeded' &&
    intent.amount === row.amountMnt &&
    intent.currency === 'MNT' &&
    intent.metadata.user_id === row.userId &&
    intent.livemode === true
  );
}
