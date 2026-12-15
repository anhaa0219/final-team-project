import { describe, expect, it } from 'vitest';
import { formatDate, formatMnt } from './format';

describe('formatDate', () => {
  it('shows YYYY-MM-DD in Ulaanbaatar time for a timestamp or a Date', () => {
    expect(formatDate(Date.UTC(2026, 11, 14, 20, 0))).toBe('2026-12-15');
    expect(formatDate(new Date('2026-12-02T03:19:45Z'))).toBe('2026-12-02');
  });

  it('shows a dash when there is no date', () => {
    expect(formatDate(null)).toBe('—');
  });
});

describe('formatMnt', () => {
  it('groups thousands and adds the tögrög sign', () => {
    expect(formatMnt(15000)).toBe('15,000₮');
    expect(formatMnt(0)).toBe('0₮');
    expect(formatMnt(1250000)).toBe('1,250,000₮');
  });
});
