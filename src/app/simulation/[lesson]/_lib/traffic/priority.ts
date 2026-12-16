// Who gives way at a junction (ЗХД "Уулзвар нэвтрэх"): main road first, then the road user from
// the right; a left turn waits for oncoming traffic going straight or right.
import type { Axis, Dir } from '@/lib/simLevels/types';
import type { Connector, Movement } from '../map/buildMap';
import { axisOf, opposite, turnTo } from '../map/geometry';

export type Control = 'none' | 'light' | 'main' | 'officer';
/** How a junction decides: its control, and where the main road runs (straight or turning). */
export type JunctionRules = { control: Control; mainAxis?: Axis; mainArms?: Dir[] };

const CONFLICT_M = 2.2;

/** Is a road user travelling `from` on the main road here (null: no main road)? */
function onMainRoad(from: Dir, rules: JunctionRules): boolean | null {
  if (rules.control !== 'main') return null;
  if (rules.mainArms) return rules.mainArms.includes(opposite(from)); // the arm it comes in on
  return rules.mainAxis ? axisOf(from) === rules.mainAxis : null;
}

export function yieldsTo(me: Movement, other: Movement, rules: JunctionRules): boolean {
  if (me.from === other.from) return false; // same approach: just follow
  const isMine = onMainRoad(me.from, rules);
  const isTheirs = onMainRoad(other.from, rules);
  if (isMine !== null && isMine !== isTheirs) return isTheirs === true;
  const isCrossing = me.turn === 'left' || me.turn === 'uturn';
  if (other.from === opposite(me.from)) {
    return isCrossing && (other.turn === 'straight' || other.turn === 'right');
  }
  // Turning back ends in the lane that traffic from the left turns right into: it goes first.
  const intoMyExit = turnTo(other.from, other.turn) === opposite(me.from);
  if (me.turn === 'uturn' && other.turn !== 'uturn' && intoMyExit) return true;
  if (rules.control === 'light' || rules.control === 'officer') return false; // flows take turns
  return other.from === turnTo(me.from, 'left'); // it comes from my right
}

const SAMPLE_M = 0.5;

/**
 * Points every 0.5 m along a polyline (and its end), each with its distance along it. The spacing
 * carries over segment ends, so a curve drawn with many short segments is sampled all the way.
 */
function resample(points: { x: number; z: number }[]): { x: number; z: number; along: number }[] {
  const out = [{ ...points[0], along: 0 }];
  let along = 0;
  let next = SAMPLE_M;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const length = Math.hypot(b.x - a.x, b.z - a.z);
    for (; next <= along + length; next += SAMPLE_M) {
      const t = (next - along) / length;
      out.push({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, along: next });
    }
    along += length;
  }
  out.push({ ...points[points.length - 1], along });
  return out;
}

/** Where two connectors first come closer than 2.2 m: distance along each, or null. */
export function conflictBetween(a: Connector, b: Connector): { atA: number; atB: number } | null {
  const isSideLane = a.fromLane < 0 || b.fromLane < 0; // a cycle lane alongside the same approach
  if (a.from === b.from && !isSideLane) return null;
  const pointsB = resample(b.points);
  for (const p of resample(a.points)) {
    const near = pointsB.find((q) => Math.hypot(p.x - q.x, p.z - q.z) < CONFLICT_M);
    if (near) return { atA: p.along, atB: near.along };
  }
  return null;
}
