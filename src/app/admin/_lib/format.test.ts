import { describe, expect, it } from 'vitest';
import { formatDate } from './format';

describe('formatDate', () => {
  it('shows YYYY-MM-DD in Ulaanbaatar time for a timestamp or a Date', () => {
    expect(formatDate(Date.UTC(2026, 11, 14, 20, 0))).toBe('2026-12-15');
    expect(formatDate(new Date('2026-12-02T03:19:45Z'))).toBe('2026-12-02');
  });

  it('shows a dash when there is no date', () => {
    expect(formatDate(null)).toBe('—');
  });
});
