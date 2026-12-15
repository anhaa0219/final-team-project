import { describe, expect, it } from 'vitest';
import { isOverLimit } from './speedLimit';

describe('isOverLimit', () => {
  it('allows driving right at the limit', () => {
    expect(isOverLimit(60, 60)).toBe(false);
    expect(isOverLimit(60.4, 60)).toBe(false);
  });

  it('is over as soon as the readout would pass the limit', () => {
    expect(isOverLimit(60.5, 60)).toBe(true);
    expect(isOverLimit(75, 60)).toBe(true);
    expect(isOverLimit(41, 40)).toBe(true);
  });
});
