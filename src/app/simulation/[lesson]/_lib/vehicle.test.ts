import { describe, expect, it } from 'vitest';
import { createVehicle, selectDirection } from './vehicle';

describe('direction selection', () => {
  it('allows switching between drive and reverse only while stopped', () => {
    const stopped = createVehicle();
    const reverse = selectDirection(stopped, true);

    expect(reverse.gear).toBe(-1);
    expect(reverse.vLong).toBe(0);
    expect(selectDirection(reverse, false).gear).toBe(1);
    expect(selectDirection({ ...stopped, vLong: 0.31 }, true).gear).toBe(1);
  });
});
