import { describe, expect, it } from 'vitest';
import { PARKING_LEVELS } from '@/lib/simLevels/parking';
import type { Bay } from '@/lib/simLevels/parking/types';
import { bodyOf, overlaps } from '../judge/bodies';
import { buildLevelMap } from '../map/levelMap';
import { onAsphalt } from '../map/surface';
import { advanceSession, createSession } from '../session';
import { createVehicle, speedKmh } from '../vehicle';
import { carCorners, checkParking, isParked } from './parkingCheck';
import { HIT_PARKED, LEFT_LOT, parkedPoses, parkingCourse } from './parkingCourse';

const BAY: Bay = { x: 10, z: -20, heading: Math.PI / 2, width: 2.5, length: 5 };
const at = (x: number, z: number, heading: number) => ({ x, z, heading });
const CAR = bodyOf('car');

describe('checkParking', () => {
  it('accepts a straight car between the lines, nose the asked way', () => {
    expect(isParked(checkParking(at(10, -20, Math.PI / 2), BAY))).toBe(true);
    expect(isParked(checkParking(at(10, -20, -Math.PI / 2), BAY, true))).toBe(true);
  });

  it('rejects a car over the line, crooked, or facing the wrong way', () => {
    expect(checkParking(at(10, -20.5, Math.PI / 2), BAY).isInside).toBe(false);
    expect(checkParking(at(10.5, -20, Math.PI / 2), BAY).isInside).toBe(false);
    expect(checkParking(at(10, -20, Math.PI / 2 + 0.2), BAY).isStraight).toBe(false);
    expect(checkParking(at(10, -20, Math.PI / 2), BAY, true).isRightWay).toBe(false);
  });
});

describe.each(PARKING_LEVELS.map((level) => [level.id, level] as const))('%s', (_id, level) => {
  const lot = level.parking!;
  const map = buildLevelMap(level);
  const target = lot.bays[lot.target];
  const parked = parkedPoses(lot).map(({ x, z, heading }) => ({ x, z, angle: heading }));
  const standing = (heading: number) => ({ ...createVehicle(target.x, target.z, heading) });
  const noseWay = target.heading + (lot.noseOut ? Math.PI : 0);
  const stepFor = (car: ReturnType<typeof createVehicle>, seconds: number) => {
    const course = parkingCourse(level, lot);
    const cabin = {} as Parameters<typeof course.step>[1]; // the parking judge never reads it
    let verdict = course.step(car, cabin, 0, 0.1);
    for (let t = 0.1; t < seconds && verdict.status === 'driving'; t += 0.1)
      verdict = course.step(car, cabin, t, 0.1);
    return verdict;
  };

  it('has a free target bay, paved all over, with both neighbours taken', () => {
    const taken = lot.parked.map(({ bay }) => bay);
    expect(new Set(taken).size).toBe(taken.length);
    expect(taken).not.toContain(lot.target);
    expect(taken).toEqual(expect.arrayContaining([lot.target - 1, lot.target + 1]));
    for (const { x, z } of carCorners(target)) expect(onAsphalt(map, x, z, 0)).toBe(true);
  });

  it('keeps parked cars, the start and the target clear of each other', () => {
    const spots = [...parked, { x: lot.start.x, z: lot.start.z, angle: lot.start.heading }];
    spots.push({ x: target.x, z: target.z, angle: target.heading });
    spots.forEach((a, i) =>
      spots.slice(i + 1).forEach((b) => expect(overlaps(CAR, a, CAR, b)).toBe(false)),
    );
  });

  it('passes after a second at rest in the bay, not at once', () => {
    expect(stepFor(standing(noseWay), 0.5).status).toBe('driving');
    expect(stepFor(standing(noseWay), 2).status).toBe('passed');
    expect(stepFor(standing(noseWay + Math.PI), 2).status).toBe('driving');
  });

  it('never races, even with the gas held down', () => {
    const session = createSession(parkingCourse(level, lot));
    session.running = true;
    session.cabin = { ...session.cabin, belt: true };
    const floored = { steer: 0, throttle: 1, brake: 0, handbrake: false };
    let fastest = 0;
    for (let i = 0; i < 240; i++) {
      advanceSession(session, floored, 1 / 60);
      fastest = Math.max(fastest, speedKmh(session.car));
    }
    expect(fastest).toBeGreaterThan(6);
    expect(fastest).toBeLessThanOrEqual(12);
  });

  it('fails on a parked car and off the asphalt', () => {
    const [hit] = parkedPoses(lot);
    expect(stepFor(createVehicle(hit.x, hit.z, 0), 1).reason).toBe(HIT_PARKED);
    expect(stepFor(createVehicle(-30, lot.start.z, 0), 1).reason).toBe(LEFT_LOT);
  });
});
