// The test driver backing into a side road or a yard: it stops where its path turns back, waits
// while anyone is coming (unless not looking is its mistake), backs along the arc facing the other
// way, then drives on out.
import type { GhostFlaw } from '@/lib/simLevels/types';
import { pointAlong } from './map/route';
import { approaching } from './traffic/courtesy';
import type { Agent } from './traffic/driver';
import type { World } from './traffic/world';

const BACK_MS = 1.5;
const AT_STOP_M = 1.5;
const LOOK_M = 100; // the careful driver looks further than the judge asks

/** Moves the ghost while it backs and returns true; false: the driving model moves it. */
export type BackingStep = (world: World, dt: number) => boolean;

export function backingGhost(ghost: Agent, flaw?: GhostFlaw): BackingStep | null {
  const backing = ghost.path.backing;
  if (!backing) return null;
  const [fromM, toM] = backing;
  ghost.stopAtM = fromM + ghost.halfLength + 0.5;
  let stage: 'drive' | 'back' | 'out' = 'drive';
  return (world, dt) => {
    if (stage === 'out') return false;
    if (stage === 'drive') {
      const isThere = ghost.speed < 0.6 && Math.abs(ghost.along - fromM) < AT_STOP_M;
      if (!isThere) return false;
      if (flaw !== 'noYield' && approaching(world, ghost, ghost, LOOK_M)) return false;
      stage = 'back';
      ghost.along = Math.max(ghost.along, fromM);
    }
    ghost.along = Math.min(toM, ghost.along + BACK_MS * dt);
    const pose = pointAlong(ghost.path, ghost.along);
    [ghost.x, ghost.z, ghost.heading] = [pose.x, pose.z, pose.heading + Math.PI];
    ghost.speed = -BACK_MS;
    if (ghost.along < toM) return true;
    [ghost.speed, ghost.stopAtM, stage] = [0, null, 'out'];
    return true;
  };
}
