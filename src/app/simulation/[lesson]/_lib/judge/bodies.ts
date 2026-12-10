// Road users as rectangles seen from above, for crash checks.
import type { AgentKind } from '../traffic/driver';

export type Body = { halfWidth: number; halfLength: number; name: string }; // name: "… мөргөлөө."
export type Placed = { x: number; z: number; angle: number }; // angle 0 faces -z, + turns right

// A forgiving hitbox: a little smaller than the drawn car (2.0 × 4.36 m), as games usually do.
export const PLAYER_BODY: Body = { halfWidth: 0.9, halfLength: 2.0, name: 'Таны машиныг' };
export const WALKER_BODY: Body = { halfWidth: 0.3, halfLength: 0.3, name: 'Явган хүнийг' };

const TOUCH_TOLERANCE_M = 0.1;

export function bodyOf(kind: AgentKind): Body {
  if (kind === 'train') return { halfWidth: 1.6, halfLength: 14, name: 'Галт тэргийг' };
  if (kind === 'bus' || kind === 'truck')
    return { halfWidth: 1.25, halfLength: 5, name: 'Машиныг' };
  return { halfWidth: 1.0, halfLength: 2.2, name: 'Машиныг' };
}

function axes(angle: number): [[number, number], [number, number]] {
  return [
    [Math.sin(angle), -Math.cos(angle)],
    [Math.cos(angle), Math.sin(angle)],
  ];
}

function reach(body: Body, angle: number, axis: [number, number]): number {
  const [forward, right] = axes(angle);
  return (
    Math.abs(body.halfLength * (forward[0] * axis[0] + forward[1] * axis[1])) +
    Math.abs(body.halfWidth * (right[0] * axis[0] + right[1] * axis[1]))
  );
}

/** Separating-axis test for two rectangles; touching within 10 cm does not count. */
export function overlaps(a: Body, at: Placed, b: Body, bt: Placed): boolean {
  const dx = bt.x - at.x;
  const dz = bt.z - at.z;
  return [...axes(at.angle), ...axes(bt.angle)].every((axis) => {
    const gap = Math.abs(dx * axis[0] + dz * axis[1]);
    return gap < reach(a, at.angle, axis) + reach(b, bt.angle, axis) - TOUCH_TOLERANCE_M;
  });
}
