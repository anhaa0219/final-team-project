// After a crash or leaving the road: the nearest stretch of lane with nobody on it.
import { DIR_HEADING } from '../map/geometry';
import type { World } from '../traffic/world';

export type Pose = { x: number; z: number; heading: number };

const CLEAR_M = 14;
const LANE_END_M = 3;
const TURNED_ROUND_COST_M = 12; // prefers a lane going the way the car was facing

export function respawnPose(world: World, from: Pose): Pose {
  const others = [...world.agents.filter((a) => a.active && !a.done), ...world.walkers];
  const spots = world.map.lanes.map((lane) => {
    const [a, b] = lane.points;
    const length = Math.hypot(b.x - a.x, b.z - a.z);
    const [ux, uz] = [(b.x - a.x) / length, (b.z - a.z) / length];
    const along = (from.x - a.x) * ux + (from.z - a.z) * uz;
    const inset = Math.min(LANE_END_M, length / 2);
    const t = Math.max(inset, Math.min(length - inset, along));
    const heading = DIR_HEADING[lane.dir];
    const pose = { x: a.x + ux * t, z: a.z + uz * t, heading };
    const turned = Math.cos(from.heading - heading) < 0 ? TURNED_ROUND_COST_M : 0;
    const isBusy = others.some((o) => Math.hypot(o.x - pose.x, o.z - pose.z) < CLEAR_M);
    const cost = Math.hypot(pose.x - from.x, pose.z - from.z) + turned + (isBusy ? 1000 : 0);
    return { pose, cost };
  });
  return spots.reduce((best, spot) => (spot.cost < best.cost ? spot : best)).pose;
}
