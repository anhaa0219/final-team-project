import { describe, expect, it } from 'vitest';
import { pressCabin } from './cabin';
import { scenarioCourse } from './scenarioCourse';
import { lessonScenario } from './scenarios';
import { advanceSession, createSession, selectGear, type Session } from './session';
import type { DriveInput } from './vehicle';

const GAS: DriveInput = { throttle: 1, brake: 0, steer: 0, handbrake: false };

function belted(): Session {
  const session = createSession(scenarioCourse(lessonScenario(1)));
  session.running = true;
  session.cabin = pressCabin(session.cabin, 'belt', 0, 0);
  return session;
}

function drive(session: Session, input: DriveInput, seconds: number) {
  for (let t = 0; t < seconds; t += 0.05) advanceSession(session, input, 0.05);
}

describe('the gear selector', () => {
  it('starts in D so the car pulls away as before', () => {
    const session = belted();
    expect(session.selector).toBe('D');
    drive(session, GAS, 1);
    expect(session.car.vLong).toBeGreaterThan(1);
  });

  it('holds the car in P and ignores the gas in N', () => {
    const parked = belted();
    expect(selectGear(parked, 'P')).toBe(true);
    drive(parked, GAS, 1);
    expect(parked.car.vLong).toBe(0);
    const neutral = belted();
    selectGear(neutral, 'N');
    drive(neutral, GAS, 1);
    expect(neutral.car.vLong).toBe(0);
  });

  it('refuses R, P and D while moving but allows N', () => {
    const session = belted();
    drive(session, GAS, 1);
    expect(selectGear(session, 'R')).toBe(false);
    expect(selectGear(session, 'P')).toBe(false);
    expect(session.selector).toBe('D');
    expect(selectGear(session, 'N')).toBe(true);
    expect(selectGear(session, 'D')).toBe(false);
  });

  it('reverses in R once stopped', () => {
    const session = belted();
    expect(selectGear(session, 'R')).toBe(true);
    expect(session.car.gear).toBe(-1);
    drive(session, GAS, 1);
    expect(session.car.vLong).toBeLessThan(0);
  });
});
