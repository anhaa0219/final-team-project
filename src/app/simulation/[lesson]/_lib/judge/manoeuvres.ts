// Rules about manoeuvres among other traffic: round an obstacle only with the oncoming lane clear,
// pull out or change lanes without cutting anyone up, never stop in a junction, on a zebra or a
// level crossing, no wrong way into a one-way road, pass works on the signed side, no reversing.
import { headingDelta } from '../cabin';
import { cellAt, cellCentre, cellKey, neighbour, opposite } from '../map/geometry';
import { projectOnPath } from '../map/route';
import { laneAt } from '../map/surface';
import type { Rule } from './context';

export const YIELD_ONCOMING = 'Саадыг тойрохдоо өөдөөс ирж буй тээврийн хэрэгсэлд зам тавьсангүй.';
export const YIELD_MERGE = 'Нийлэхдээ замын урсгалд зам тавьсангүй.';
export const KEEP_CLEAR = 'Түгжрэлтэй үед уулзвар, гарц дээр орж зогслоо.';
export const NO_ENTRY = 'Орохыг хориглосон замд орлоо.';
export const KEEP_SIDE = 'Саадыг тэмдэгт заасан талаар тойрсонгүй.';
export const REVERSE = 'Ухрахыг хориглосон газар ухарлаа.';

const ONCOMING_REACH_M = 45;
const MERGE_BEHIND_M = 25;
const MERGE_WINDOW_S = 3;
const STOPPED_MS = 0.3;
const JAM_GRACE_S = 1.5;
const REVERSING_MS = -0.5;
const ZEBRA_REACH_M = 2.2; // half a car: standing with any part on the stripes

/** In the oncoming lane while someone in it is coming at the car. */
export const yieldOncoming: Rule = ({ world, lane, routeDir, car, front }) => {
  if (!lane || lane.shared || lane.index < 0 || lane.dir !== opposite(routeDir)) return null;
  for (const agent of world.agents) {
    if (!agent.active || agent.done || agent.speed < 1) continue;
    if (Math.cos(headingDelta(car.heading, agent.heading)) > -0.5) continue;
    const spot = laneAt(world.map, agent.x, agent.z);
    if (spot?.dir !== lane.dir) continue;
    const hit = projectOnPath(world.player.path, agent.x, agent.z, front, front + ONCOMING_REACH_M);
    if (hit.distance < 5) return YIELD_ONCOMING;
  }
  return null;
};

/** Moving into another lane (or off the kerb) right in front of someone coming in it. */
export const yieldMerge: Rule = ({ world, lane, car }, state) => {
  const before = state.lane;
  if (!lane || !before || before.dir !== lane.dir || before.index === lane.index) return null;
  for (const agent of world.agents) {
    if (!agent.active || agent.done) continue;
    if (Math.cos(headingDelta(car.heading, agent.heading)) < 0.5) continue;
    const spot = laneAt(world.map, agent.x, agent.z);
    if (spot?.dir !== lane.dir || spot.index !== lane.index) continue;
    const forward = { x: Math.sin(car.heading), z: -Math.cos(car.heading) };
    const behind = -((agent.x - car.x) * forward.x + (agent.z - car.z) * forward.z);
    if (behind < -(agent.halfLength + 2.2) || behind > MERGE_BEHIND_M) continue;
    const closing = agent.speed - Math.abs(car.vLong);
    if (behind < agent.halfLength + 2.2 || behind / Math.max(closing, 0.1) < MERGE_WINDOW_S) {
      return YIELD_MERGE;
    }
  }
  return null;
};

/** Standing still with any part of the car in a junction box or on a zebra. */
export const keepClear: Rule = ({ world, car, dt }, state) => {
  const tile = world.map.byCell.get(cellKey(cellAt(car.x, car.z)));
  const isInBox = tile?.kind === 'cross' && laneAt(world.map, car.x, car.z) === null;
  const isOnZebra = world.map.crosswalks.some((zebra) => {
    const along = zebra.axis === 'ew' ? car.z - zebra.z : car.x - zebra.x;
    const across = zebra.axis === 'ew' ? car.x - zebra.x : car.z - zebra.z;
    return Math.abs(along) < zebra.depth / 2 + ZEBRA_REACH_M && Math.abs(across) < zebra.halfLength;
  });
  const isStanding = Math.abs(car.vLong) < STOPPED_MS && (isInBox || isOnZebra);
  state.jamS = isStanding ? state.jamS + dt : 0;
  return state.jamS > JAM_GRACE_S ? KEEP_CLEAR : null;
};

/** Checked as the car leaves a junction box: not the wrong way into a one-way road. */
export const noEntry: Rule = ({ world, car }, state) => {
  const leaving = state.inBox;
  const cross = world.map.tiles.find((t) => t.kind === 'cross' && `x${cellKey(t.at)}` === leaving);
  if (!cross) return null;
  const centre = cellCentre(cross.at);
  const [dx, dz] = [car.x - centre.x, car.z - centre.z];
  const exit = Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 'e' : 'w') : dz > 0 ? 's' : 'n';
  const road = world.map.byCell.get(cellKey(neighbour(cross.at, exit)));
  return road?.kind === 'road' && road.oneWay && road.oneWay !== exit ? NO_ENTRY : null;
};

/** Going past a works barrier with a "keep right" sign on it: only to its right. */
export const keepSide: Rule = ({ world, car }, state) => {
  for (const agent of world.agents) {
    if (agent.keepSide !== 'right' || state.barriersPassed.includes(agent.id)) continue;
    const forward = { x: Math.sin(agent.heading), z: -Math.cos(agent.heading) };
    const ahead = (car.x - agent.x) * forward.x + (car.z - agent.z) * forward.z;
    if (ahead < 0) continue;
    state.barriersPassed = [...state.barriersPassed, agent.id];
    const right = (car.x - agent.x) * -forward.z + (car.z - agent.z) * forward.x;
    if (Math.abs(right) < 6 && right < 0) return KEEP_SIDE;
  }
  return null;
};

/** Backing up where the level forbids it (a junction, a zebra, a crossing, a bend…). */
export const reverse: Rule = ({ level, car, front }) => {
  const isBanned = (level.noReverseM ?? []).some(([from, to]) => front >= from && front <= to);
  return isBanned && car.vLong < REVERSING_MS ? REVERSE : null;
};
