// Pure checks on what Wire tells us. The database side is src/lib/payments.ts.
import { PRICE_MNT } from '@/lib/pricing';
import type { WireIntent } from '@/lib/wire';

/**
 * Only a live, succeeded 19 900₮ MNT intent made for this row's user may mark the row paid.
 * Anything else (a test intent, another amount, another user) is refused.
 */
export function isTrustedSuccess(
  intent: WireIntent,
  row: { userId: string; amountMnt: number },
): boolean {
  return (
    intent.status === 'succeeded' &&
    intent.amount === PRICE_MNT &&
    row.amountMnt === PRICE_MNT &&
    intent.currency === 'MNT' &&
    intent.metadata.user_id === row.userId &&
    intent.livemode === true
  );
}
