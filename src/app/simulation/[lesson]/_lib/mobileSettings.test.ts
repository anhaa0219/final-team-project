import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, parseSettings } from './mobileSettings';

describe('saved phone settings', () => {
  it('defaults to the easiest controls', () => {
    expect(DEFAULT_SETTINGS).toEqual({
      steering: 'buttons',
      autoGas: true,
      hand: 'right',
      haptics: true,
      quality: 'auto',
    });
  });

  it('keeps valid fields and repairs broken ones', () => {
    const saved = JSON.stringify({ steering: 'wheel', hand: 'sideways', quality: 2 });
    expect(parseSettings(saved)).toEqual({ ...DEFAULT_SETTINGS, steering: 'wheel', quality: 2 });
  });

  it('survives missing or corrupt data', () => {
    expect(parseSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings('{not json')).toEqual(DEFAULT_SETTINGS);
  });
});
