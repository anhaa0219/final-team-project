import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, parseSettings } from './mobileSettings';

describe('saved phone settings', () => {
  it('defaults to the game-style wheel with Авто хурд', () => {
    expect(DEFAULT_SETTINGS).toEqual({
      steering: 'wheel',
      autoGas: true,
      hand: 'right',
      haptics: true,
      quality: 'auto',
    });
  });

  it('keeps valid fields and repairs broken ones', () => {
    const saved = JSON.stringify({ steering: 'buttons', hand: 'sideways', quality: 2 });
    expect(parseSettings(saved)).toEqual({ ...DEFAULT_SETTINGS, steering: 'buttons', quality: 2 });
  });

  it('survives missing or corrupt data', () => {
    expect(parseSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings('{not json')).toEqual(DEFAULT_SETTINGS);
  });
});
