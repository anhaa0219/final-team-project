// People and cars going by inside a parking level. They keep to their path and stop for a car that
// is already in the way; cutting in front of a moving one is the driver's mistake.
import type { PasserDef, Pose, Spot } from '@/lib/simLevels/parking/types';
import { bodyOf, overlaps, PLAYER_BODY, WALKER_BODY, type Body } from '../judge/bodies';

export type Passer = Pose & {
  def: PasserDef;
  body: Body;
  length: number; // of the whole path
  along: number;
  speed: number; // m/s
  freeM: number; // clear path ahead of the front, up to its reach
  isActive: boolean; // on the scene: not before its delay, not past the end of its path
};

type PasserStyle = {
  accel: number;
  brake: number;
  keepM: number; // stops this far from a car in the way
  spareM: number; // looks this much further than it needs to stop
  cutS: number; // moving in front closer than this many seconds is cutting in
  cutM: number; // …and closer than this many metres always is
};
const STYLES: Record<PasserDef['kind'], PasserStyle> = {
  car: { accel: 1.8, brake: 3.5, keepM: 1.6, spareM: 4, cutS: 1.3, cutM: 1.5 },
  person: { accel: 3, brake: 6, keepM: 0.7, spareM: 1.5, cutS: 0.5, cutM: 0.3 },
};
const PROBE_M = 0.5;
const CORNER_M = 1.2; // turns this much before and after a corner of the path
const MOVING_MS = 0.1;

const CUT_IN: Record<PasserDef['kind'], string> = {
  car: 'Явж байсан машинд зам тавьсангүй.',
  person: 'Явган хүнд зам тавьсангүй.',
};

function pointAt(path: Spot[], along: number): Spot {
  let left = Math.max(0, along);
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]];
    const length = Math.hypot(b.x - a.x, b.z - a.z);
    if (left <= length || i === path.length - 1) {
      const part = Math.min(1, left / length);
      return { x: a.x + (b.x - a.x) * part, z: a.z + (b.z - a.z) * part };
    }
    left -= length;
  }
  return path[0];
}

function poseAt(passer: Pick<Passer, 'def' | 'length'>, along: number): Pose {
  const { path } = passer.def;
  const [from, to] = [Math.max(0, along - CORNER_M), Math.min(passer.length, along + CORNER_M)];
  const [back, front] = [pointAt(path, from), pointAt(path, to)];
  return { ...pointAt(path, along), heading: Math.atan2(front.x - back.x, back.z - front.z) };
}

export function createPassers(defs: PasserDef[] = []): Passer[] {
  return defs.map((def) => {
    const length = def.path
      .slice(1)
      .reduce((sum, { x, z }, i) => sum + Math.hypot(x - def.path[i].x, z - def.path[i].z), 0);
    return {
      def,
      length,
      body: def.kind === 'car' ? bodyOf('car') : WALKER_BODY,
      ...poseAt({ def, length }, 0),
      along: 0,
      speed: 0,
      freeM: Infinity,
      isActive: false,
    };
  });
}

/** Metres from its front to the player's car, if that stands on its path within `reachM`. */
function freeAhead(passer: Passer, player: Pose, reachM: number): number {
  const near = reachM + passer.body.halfLength + 3;
  if (Math.hypot(player.x - passer.x, player.z - passer.z) > near) return Infinity;
  const me = { x: player.x, z: player.z, angle: player.heading };
  for (let ahead = 0; ahead <= reachM; ahead += PROBE_M) {
    const { x, z, heading } = poseAt(passer, passer.along + ahead);
    if (overlaps(PLAYER_BODY, me, passer.body, { x, z, angle: heading })) return ahead;
  }
  return Infinity;
}

/**
 * Moves everyone on by `dt`. Returns the player's mistake, if they drove in front of somebody who
 * was too close to stop comfortably.
 */
export function stepPassers(
  passers: Passer[],
  player: Pose & { speed: number },
  time: number,
  dt: number,
): string | null {
  let mistake: string | null = null;
  for (const passer of passers) {
    const { def } = passer;
    passer.isActive = time >= def.delayS && passer.along < passer.length;
    if (!passer.isActive) continue;
    const { accel, brake, keepM, spareM, cutS, cutM } = STYLES[def.kind];
    const top = def.kmh / 3.6;
    const freeM = freeAhead(passer, player, (top * top) / (2 * brake) + keepM + spareM);
    const isNew = freeM < Infinity && passer.freeM === Infinity;
    const isClose = freeM < Math.max(cutM, passer.speed * cutS);
    const isMoving = Math.abs(player.speed) > MOVING_MS && passer.speed > MOVING_MS;
    if (isNew && isClose && isMoving) mistake = CUT_IN[def.kind];
    passer.freeM = freeM;
    const safe = Math.sqrt(2 * brake * Math.max(0, freeM - keepM));
    const wanted = Math.min(top, safe);
    passer.speed = Math.min(wanted, passer.speed + accel * dt);
    passer.along += passer.speed * dt;
    Object.assign(passer, poseAt(passer, passer.along));
  }
  return mistake;
}

export function hitPasser(passers: Passer[], player: Pose): string | null {
  const me = { x: player.x, z: player.z, angle: player.heading };
  const hit = passers.find(
    ({ isActive, body, x, z, heading }) =>
      isActive && overlaps(PLAYER_BODY, me, body, { x, z, angle: heading }),
  );
  return hit ? `${hit.body.name} мөргөлөө.` : null;
}
