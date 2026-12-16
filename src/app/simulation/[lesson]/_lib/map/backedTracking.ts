// Following a car along a path that it partly drives backwards (into a side road and out again):
// the stretch backed along lies over the one driven out, so the way the car moves decides.
import { projectOnPath, type RoutePath } from './route';

const MISFIT_M = 6; // a point the car moves the wrong way at counts this much further away
const STILL_MS = 0.1;

type Pose = { x: number; z: number; speed: number };

/** The car's place along `path` near `along`, judged by distance and by moving back or ahead. */
export function backedAlong(path: RoutePath, pose: Pose, along: number): number {
  const backing = path.backing;
  const from = along - 10;
  const to = along + 30;
  if (!backing) return projectOnPath(path, pose.x, pose.z, from, to).along;
  const windows: Array<[number, number]> = [
    [from, backing[0]],
    [backing[0], backing[1]],
    [backing[1], to],
  ];
  let best = { score: Infinity, along };
  for (const [lo, hi] of windows) {
    if (hi < from || lo > to) continue;
    const hit = projectOnPath(path, pose.x, pose.z, Math.max(lo, from), Math.min(hi, to));
    if (!Number.isFinite(hit.distance)) continue;
    const isBacking = hit.along > backing[0] && hit.along < backing[1];
    const fits = isBacking ? pose.speed < STILL_MS : pose.speed > -STILL_MS;
    const score = hit.distance + (fits ? 0 : MISFIT_M);
    if (score < best.score) best = { score, along: hit.along };
  }
  return best.along;
}
