import { describe, expect, it } from 'vitest';
import { followCabin, pressCabin, START_CABIN } from './cabin';

describe('cabin controls', () => {
  it('pressing the same signal twice turns it off', () => {
    const on = pressCabin(START_CABIN, 'signalLeft', 2, 0);
    expect(on).toMatchObject({ signal: 'left', signalOnSince: 2 });
    expect(pressCabin(on, 'signalLeft', 3, 0).signal).toBeNull();
  });

  it('switches straight from one signal to the other', () => {
    const left = pressCabin(START_CABIN, 'signalLeft', 2, 0);
    expect(pressCabin(left, 'signalRight', 4, 0)).toMatchObject({
      signal: 'right',
      signalOnSince: 4,
    });
  });

  it('the signal cancels itself once a turn of over 60° straightens out', () => {
    let cabin = pressCabin(START_CABIN, 'signalRight', 0, 0);
    cabin = followCabin(cabin, 1.2); // still turning
    expect(cabin.signal).toBe('right');
    cabin = followCabin(cabin, Math.PI / 2);
    cabin = followCabin(cabin, Math.PI / 2); // settled on the new road
    expect(cabin.signal).toBeNull();
  });

  it('a lane change (under 60°) keeps the signal until pressed again', () => {
    let cabin = pressCabin(START_CABIN, 'signalLeft', 0, 0);
    cabin = followCabin(followCabin(cabin, -0.2), -0.2);
    expect(cabin.signal).toBe('left');
  });

  it('lights cycle off → low → high → off; belt and hazard toggle', () => {
    const low = pressCabin(START_CABIN, 'lights', 0, 0);
    const high = pressCabin(low, 'lights', 0, 0);
    expect([low.lights, high.lights, pressCabin(high, 'lights', 0, 0).lights]).toEqual([
      'low',
      'high',
      'off',
    ]);
    expect(pressCabin(START_CABIN, 'belt', 0, 0).belt).toBe(true);
    expect(pressCabin(START_CABIN, 'hazard', 0, 0).hazard).toBe(true);
  });
});
