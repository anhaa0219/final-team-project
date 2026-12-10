// Pedestrians crossing at a zebra: they wait on the pavement, start when the player comes close
// (or after a delay) and keep walking — on a crossing they have priority.
import type { Dir, WalkerDef } from '@/lib/simLevels/types';
import type { Crosswalk, RoadMap } from '../map/buildMap';
import { DIR_VECTOR, rightOf, type Point } from '../map/geometry';
import { walkersMayCross } from './lights';
import type { World } from './world';

export type Walker = {
  id: string;
  def: WalkerDef;
  crosswalk: number;
  from: Point;
  to: Point;
  x: number;
  z: number;
  heading: number;
  walking: boolean;
  done: boolean;
  walked: number;
};

const WALK_SPEED = 1.3;
const KERB_OFFSET = 1.5; // waits this far beyond the road edge
const DEFAULT_TRIGGER_M = 40;

function endsOf(zebra: Crosswalk): [Point, Point] {
  const reach = zebra.halfLength + KERB_OFFSET;
  return zebra.axis === 'ew'
    ? [
        { x: zebra.x - reach, z: zebra.z },
        { x: zebra.x + reach, z: zebra.z },
      ]
    : [
        { x: zebra.x, z: zebra.z - reach },
        { x: zebra.x, z: zebra.z + reach },
      ];
}

/**
 * `fromSide` is seen by the player at the start: 'right' = the end towards the player's right
 * (or, on a crosswalk running the player's way, the far end).
 */
export function createWalker(map: RoadMap, def: WalkerDef, playerDir: Dir): Walker {
  const zebra = map.crosswalks[def.crosswalk];
  const right = rightOf(playerDir);
  const ahead = DIR_VECTOR[playerDir];
  const score = (p: Point) =>
    (p.x - zebra.x) * right.x +
    (p.z - zebra.z) * right.z +
    0.5 * ((p.x - zebra.x) * ahead.x + (p.z - zebra.z) * ahead.z);
  const [a, b] = endsOf(zebra);
  const rightEnd = score(a) > score(b) ? a : b;
  const leftEnd = rightEnd === a ? b : a;
  const [from, to] = def.fromSide === 'right' ? [rightEnd, leftEnd] : [leftEnd, rightEnd];
  return {
    id: def.id,
    def,
    crosswalk: def.crosswalk,
    from,
    to,
    x: from.x,
    z: from.z,
    heading: Math.atan2(to.x - from.x, -(to.z - from.z)),
    walking: false,
    done: false,
    walked: 0,
  };
}

export function stepWalker(world: World, walker: Walker, dt: number): void {
  if (walker.done) return;
  const zebra = world.map.crosswalks[walker.crosswalk];
  if (!walker.walking) {
    const isDue = walker.def.delayS !== undefined && world.time >= walker.def.delayS;
    const playerNear =
      Math.hypot(world.player.x - zebra.x, world.player.z - zebra.z) <
      (walker.def.triggerM ?? DEFAULT_TRIGGER_M);
    const hasGreen = !zebra.crossId || walkersMayCross(world.level.light, zebra.axis, world.time);
    if (!(isDue || playerNear) || !hasGreen) return;
    walker.walking = true;
  }
  const total = Math.hypot(walker.to.x - walker.from.x, walker.to.z - walker.from.z);
  walker.walked = Math.min(total, walker.walked + WALK_SPEED * dt);
  const t = walker.walked / total;
  walker.x = walker.from.x + (walker.to.x - walker.from.x) * t;
  walker.z = walker.from.z + (walker.to.z - walker.from.z) * t;
  if (walker.walked >= total) [walker.walking, walker.done] = [false, true];
}

/** Walking on (or stepping onto) crosswalk `index`. */
export function walkerBlocks(walker: Walker, index: number): boolean {
  return walker.crosswalk === index && walker.walking;
}
