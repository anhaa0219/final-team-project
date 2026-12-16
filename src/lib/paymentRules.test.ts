import { describe, expect, it } from 'vitest';
import { isTrustedSuccess } from './paymentRules';
import { PRICE_MNT } from './pricing';
import type { WireIntent } from './wire';

const intent = (overrides: Partial<WireIntent> = {}): WireIntent => ({
  id: 'pi_1',
  status: 'succeeded',
  amount: PRICE_MNT,
  currency: 'MNT',
  livemode: true,
  metadata: { user_id: 'user_1' },
  ...overrides,
});
const row = { userId: 'user_1', amountMnt: PRICE_MNT };

describe('isTrustedSuccess', () => {
  it('accepts a live payment of the amount we asked for', () => {
    expect(isTrustedSuccess(intent(), row)).toBe(true);
  });

  it('still accepts an invoice opened before the price changed', () => {
    const old = { userId: 'user_1', amountMnt: 19900 };
    expect(isTrustedSuccess(intent({ amount: 19900 }), old)).toBe(true);
  });

  it('refuses an amount other than the one on the invoice', () => {
    expect(isTrustedSuccess(intent({ amount: 100 }), row)).toBe(false);
    expect(isTrustedSuccess(intent(), { userId: 'user_1', amountMnt: 19900 })).toBe(false);
  });

  it('refuses a test payment, another user, another currency or an unfinished payment', () => {
    expect(isTrustedSuccess(intent({ livemode: false }), row)).toBe(false);
    expect(isTrustedSuccess(intent({ metadata: { user_id: 'user_2' } }), row)).toBe(false);
    expect(isTrustedSuccess(intent({ currency: 'USD' }), row)).toBe(false);
    expect(isTrustedSuccess(intent({ status: 'processing' }), row)).toBe(false);
  });
});
