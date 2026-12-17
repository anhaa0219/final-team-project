import { describe, expect, it } from 'vitest';
import { parseView } from './filters';

describe('parseView', () => {
  it('opens each of the three views from the URL', () => {
    expect(parseView('payments')).toBe('payments');
    expect(parseView('feedback')).toBe('feedback');
    expect(parseView('users')).toBe('users');
  });

  it('falls back to users for anything else', () => {
    expect(parseView(undefined)).toBe('users');
    expect(parseView(['feedback'])).toBe('users');
    expect(parseView('<script>')).toBe('users');
  });
});
