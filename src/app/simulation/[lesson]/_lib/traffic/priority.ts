// Who gives way at a junction (ЗХД "Уулзвар нэвтрэх"): main road first, then the road user from
// the right; a left turn waits for oncoming traffic going straight or right.
import type { Axis } from '@/lib/simLevels/types';
import type { Connector, Movement } from '../map/buildMap';
import { axisOf, opposite, turnTo } from '../map/geometry';

export type Control = 'none' | 'light' | 'main' | 'officer';

const CONFLICT_M = 2.2;

export function yieldsTo(
  me: Movement,
  other: Movement,
  control: Control,
  mainAxis?: Axis,
): boolean {
  if (me.from === other.from) return false; // same approach: just follow
  if (control === 'main' && mainAxis) {
    const isMine = axisOf(me.from) === mainAxis;
    const isTheirs = axisOf(other.from) === mainAxis;
    if (isMine !== isTheirs) return isTheirs;
  }
  const isOncoming = other.from === opposite(me.from);
  if (isOncoming) return me.turn === 'left' && other.turn !== 'left';
  if (control === 'light' || control === 'officer') return false; // crossing flows never go together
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
  if (a.from === b.from) return null;
  const pointsB = resample(b.points);
  for (const p of resample(a.points)) {
    const near = pointsB.find((q) => Math.hypot(p.x - q.x, p.z - q.z) < CONFLICT_M);
    if (near) return { atA: p.along, atB: near.along };
  }
  return null;
}
