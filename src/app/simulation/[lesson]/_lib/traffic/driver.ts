// A road user driving its route: car-following (intelligent driver model), lights, giving way at
// junctions and to pedestrians. The same code drives traffic and the test ghost.
import type { RouteDef, TrafficDef } from '@/lib/simLevels/types';
import type { RoadMap } from '../map/buildMap';
import { headingDelta } from '../cabin';
import { LANE_CHANGE_M, pointAlong, projectOnPath, routePath, type RoutePath } from '../map/route';
import { hasStopSign } from '../map/autoSigns';
import { limitAt } from '../map/surface';
import { lightAllows, lightFor } from './lights';
import { officerCall } from './officer';
import { overtakerBlocksPass, uTurnBlocked } from './courtesy';
import { keepClearGap, laneBlocksMerge, oncomingBlocksPass, slowPastCap } from './waits';
import { walkerBlocks } from './walkers';
import type { World } from './world';
import { crossTileOf, mustYield } from './yielding';
import { uphillWaitGap } from './hills';

export { etaTo, mustYield } from './yielding';

export type AgentKind = TrafficDef['kind'] | 'player';

export type DriverStyle = {
  speedKmh: number; // cruising speed cap
  limitOffsetKmh: number; // drives at the limit plus this (careful drivers: negative)
  timeGapS: number;
  minGapM: number;
  obeysLights: boolean;
  obeysOfficer: boolean;
  yields: boolean; // gives way at junctions and to pedestrians
  haltsAtStop: boolean; // full stop at a "STOP" sign's line
  keepsClear: boolean; // never drives into a junction or onto a zebra it cannot leave
  slowsPast?: boolean; // slows down past a standing vehicle that asks for it (default true)
};

export type CrosswalkOnPath = { index: number; along: number };

export type Agent = {
  id: string;
  kind: AgentKind;
  route: RouteDef;
  path: RoutePath;
  crosswalks: CrosswalkOnPath[];
  along: number; // centre, metres along the path
  speed: number;
  style: DriverStyle;
  signal: 'left' | 'right' | null;
  x: number;
  z: number;
  heading: number;
  startS: number;
  startAtPlayerM: number | null;
  stopAtM: number | null;
  active: boolean;
  done: boolean;
  halfLength: number;
  siren: boolean; // beacons on: every other road user gives way to it
  hazard: boolean;
  halted: string[]; // connectors whose "STOP" line it has stopped at
  goAfterS: number | null; // its `stopAtM` is lifted at this time (a queue moving on)
  passFirst: boolean; // its pass has priority over oncoming traffic
  keepSide: 'right' | 'both' | null; // a works barrier: the side traffic may pass it
  beacon: boolean; // yellow beacon (works, slow vehicle): drawn flashing, gets no priority
  slowPastKmh: number | null; // while it stands, others pass it no faster than this
};

export const HALF_LENGTH: Record<AgentKind, number> = {
  car: 2.2,
  bus: 5,
  truck: 5,
  train: 14,
  bike: 0.9,
  works: 1.2,
  player: 2.18,
};
export const TRAFFIC_STYLE: Omit<DriverStyle, 'speedKmh'> = {
  limitOffsetKmh: 0,
  timeGapS: 1.5,
  minGapM: 2.5,
  obeysLights: true,
  obeysOfficer: true,
  yields: true,
  haltsAtStop: true,
  keepsClear: true,
};

const MAX_ACCEL = 1.5;
const COMFORT_BRAKE = 2.5;
const LOOK_AHEAD_M = 80;
const SAME_PATH_M = 1.6;
const TURN_SPEED = 5; // m/s through a junction turn
const SIGNAL_BEFORE_M = 40;
const PASS_SIGNAL_M = 25; // signals this far before pulling out to pass or back in

function crosswalksOnPath(map: RoadMap, path: RoutePath): CrosswalkOnPath[] {
  return map.crosswalks.flatMap((zebra, index) => {
    const hit = projectOnPath(path, zebra.x, zebra.z);
    if (hit.distance > zebra.halfLength) return [];
    const { heading } = pointAlong(path, hit.along);
    const walksAlongX = zebra.axis === 'ew';
    const isAcross = Math.abs(walksAlongX ? Math.sin(heading) : Math.cos(heading)) < 0.5;
    return isAcross ? [{ index, along: hit.along }] : [];
  });
}

export function createAgent(
  map: RoadMap,
  init: {
    id: string;
    kind: AgentKind;
    route: RouteDef;
    style: DriverStyle;
    startS?: number;
    startAtPlayerM?: number;
    stopAtM?: number;
    siren?: boolean;
    hazard?: boolean;
    goAfterS?: number;
    passFirst?: boolean;
    keepSide?: 'right' | 'both';
    beacon?: boolean;
    slowPastKmh?: number;
  },
): Agent {
  const path = routePath(map, init.route);
  const start = pointAlong(path, 0);
  return {
    id: init.id,
    kind: init.kind,
    route: init.route,
    path,
    crosswalks: crosswalksOnPath(map, path),
    along: 0,
    speed: 0,
    style: init.style,
    signal: null,
    x: start.x,
    z: start.z,
    heading: start.heading,
    startS: init.startS ?? 0,
    startAtPlayerM: init.startAtPlayerM ?? null,
    stopAtM: init.stopAtM ?? null,
    active: false,
    done: false,
    halfLength: HALF_LENGTH[init.kind],
    siren: init.siren ?? false,
    hazard: init.hazard ?? false,
    halted: [],
    goAfterS: init.goAfterS ?? null,
    passFirst: init.passFirst ?? false,
    keepSide: init.keepSide ?? null,
    beacon: init.beacon ?? false,
    slowPastKmh: init.slowPastKmh ?? null,
  };
}

function cruiseSpeed(world: World, agent: Agent): number {
  let target = agent.style.speedKmh / 3.6;
  for (let ahead = 0; ahead <= 60; ahead += 5) {
    const spot = pointAlong(agent.path, agent.along + agent.halfLength + ahead);
    const limit =
      Math.max(1, limitAt(world.map, spot.x, spot.z) + agent.style.limitOffsetKmh) / 3.6;
    target = Math.min(target, Math.sqrt(limit * limit + 2 * 1.2 * ahead));
  }
  for (const crossing of agent.path.crossings) {
    if (agent.along > crossing.endM) continue;
    const isRound = crossTileOf(world, crossing.movement.crossId)?.round === true;
    if (crossing.movement.turn === 'straight' && !isRound) continue; // a roundabout is a turn
    const toTurn = Math.max(0, crossing.startM - (agent.along + agent.halfLength));
    target = Math.min(target, Math.sqrt(TURN_SPEED * TURN_SPEED + 2 * 1.5 * toTurn));
  }
  if (agent.style.slowsPast !== false) target = Math.min(target, slowPastCap(world, agent));
  return Math.max(target, 0.1);
}

function signalOf(world: World, agent: Agent): 'left' | 'right' | null {
  const front = agent.along + agent.halfLength;
  const turn = agent.path.crossings.find(
    (c) => front < c.endM && c.startM - front < SIGNAL_BEFORE_M,
  );
  const isBend = turn && crossTileOf(world, turn.movement.crossId)?.bend;
  if (turn && turn.movement.turn !== 'straight' && !isBend) {
    return turn.movement.turn === 'right' ? 'right' : 'left';
  }
  const pass = agent.route.pass;
  if (pass && agent.along > pass[0] - PASS_SIGNAL_M && agent.along < pass[0] + LANE_CHANGE_M) {
    return 'left'; // pulling out to pass
  }
  if (pass && agent.along > pass[1] - LANE_CHANGE_M - PASS_SIGNAL_M && agent.along < pass[1]) {
    return 'right'; // back into the own lane
  }
  const change = agent.route.laneChange;
  if (!change || agent.along < change.afterM - SIGNAL_BEFORE_M || agent.along > change.afterM + 25)
    return null;
  return change.lane < (agent.route.lane ?? 0) ? 'right' : 'left';
}

/** The nearest reason to stop ahead: [gap in metres to it, its speed]. */
function nearestObstacle(world: World, agent: Agent, others: Agent[]): [number, number] {
  const front = agent.along + agent.halfLength;
  let gap = Infinity;
  let leadSpeed = 0;
  const consider = (distance: number, speed: number) => {
    if (distance < gap) [gap, leadSpeed] = [distance, speed];
  };
  // A line is not a car: stop 0.5 m before it, not a following distance before it.
  const stopAt = (distance: number) => consider(distance + agent.style.minGapM - 0.5, 0);
  for (const other of others) {
    if (other === agent || !other.active || other.done) continue;
    const hit = projectOnPath(
      agent.path,
      other.x,
      other.z,
      agent.along + 0.1,
      agent.along + LOOK_AHEAD_M,
    );
    if (hit.distance > SAME_PATH_M) continue;
    const heading = pointAlong(agent.path, hit.along).heading;
    consider(
      hit.along - front - other.halfLength,
      other.speed * Math.cos(headingDelta(heading, other.heading)),
    );
  }
  if (agent.stopAtM !== null) stopAt(agent.stopAtM - front);
  const pass = agent.route.pass;
  if (pass && oncomingBlocksPass(world, agent)) stopAt(pass[0] - agent.along);
  if (pass && overtakerBlocksPass(world, agent)) stopAt(pass[0] - agent.along);
  const uTurnAtM = agent.route.uTurnAtM;
  if (uTurnAtM !== undefined && uTurnBlocked(world, agent)) stopAt(uTurnAtM + 1 - front);
  const change = agent.route.laneChange;
  if (change && laneBlocksMerge(world, agent)) stopAt(change.afterM - 1 - agent.along);
  const clearGap = keepClearGap(world, agent);
  if (clearGap !== null) stopAt(clearGap);
  const uphillGap = uphillWaitGap(world, agent);
  if (uphillGap !== null) stopAt(uphillGap);
  const next = agent.path.crossings.find((c) => front < c.startM + 0.5);
  if (next && front <= next.stopM + 0.5) {
    const tile = world.map.tiles.find(
      (t) => t.kind === 'cross' && `x${t.at[0]},${t.at[1]}` === next.movement.crossId,
    );
    const canStop = (agent.speed * agent.speed) / (2 * COMFORT_BRAKE) <= next.stopM - front + 0.5;
    const call = agent.style.obeysOfficer ? officerCall(world, next.movement) : null;
    const lights =
      tile?.kind === 'cross' &&
      (tile.control === 'light' || (tile.control === 'officer' && world.level.light !== undefined));
    if (call) {
      if (call === 'stop' || (call === 'amber' && canStop)) stopAt(next.stopM - front);
    } else if (lights && agent.style.obeysLights) {
      const { from, turn } = next.movement;
      const phase = lightFor(world.level.light, from, world.time);
      const isOnArrow = lightAllows(world.level.light, from, turn, world.time) && phase === 'red';
      if ((phase === 'red' && !isOnArrow) || (phase === 'yellow' && canStop)) {
        stopAt(next.stopM - front);
      }
    }
    if (agent.style.yields && mustYield(world, agent, next)) stopAt(next.stopM - front);
    const mustHalt = agent.style.haltsAtStop && !agent.halted.includes(next.connectorId);
    if (mustHalt && hasStopSign(world.map, next.movement)) stopAt(next.stopM - front);
  }
  if (agent.style.yields) {
    for (const zebra of agent.crosswalks) {
      const crosswalk = world.map.crosswalks[zebra.index];
      const edge = zebra.along - crosswalk.depth / 2 - 1;
      if (zebra.along < front - 1 || edge - front > 40) continue;
      if (world.walkers.some((walker) => walkerBlocks(walker, zebra.index))) stopAt(edge - front);
    }
  }
  return [gap, leadSpeed];
}

export function driveAgent(world: World, agent: Agent, others: Agent[], dt: number): void {
  if (agent.done) return;
  if (!agent.active) {
    if (world.time < agent.startS) return;
    if (agent.startAtPlayerM !== null && world.player.along < agent.startAtPlayerM) return;
    agent.active = true;
    // traffic enters the scene already moving, unless it pulls out from the kerb (lane -1)
    const isAtKerb = (agent.route.lane ?? 0) < 0;
    if (!isAtKerb && agent.style.speedKmh > 0) agent.speed = cruiseSpeed(world, agent);
  }
  if (agent.style.speedKmh <= 0) return; // parked: a broken-down car, a works barrier
  if (agent.goAfterS !== null && world.time >= agent.goAfterS) agent.stopAtM = null;
  const [gap, leadSpeed] = nearestObstacle(world, agent, others);
  const { timeGapS, minGapM } = agent.style;
  const v = agent.speed;
  const desired =
    minGapM +
    Math.max(0, v * timeGapS + (v * (v - leadSpeed)) / (2 * Math.sqrt(MAX_ACCEL * COMFORT_BRAKE)));
  const free = 1 - (v / cruiseSpeed(world, agent)) ** 4;
  const interaction = Number.isFinite(gap) ? (desired / Math.max(gap, 0.1)) ** 2 : 0;
  const accel = Math.max(-9, MAX_ACCEL * (free - interaction));
  agent.speed = Math.max(0, v + accel * dt);
  const isHeldAtStop = leadSpeed === 0 && gap < minGapM + 0.2 && agent.speed < 0.5;
  if (isHeldAtStop) {
    agent.speed = 0; // the driving model only creeps towards a stop
    const front = agent.along + agent.halfLength;
    const line = agent.path.crossings.find((c) => Math.abs(c.stopM - front) < 2);
    if (line && !agent.halted.includes(line.connectorId)) agent.halted.push(line.connectorId);
  }
  agent.along = Math.min(agent.path.length, agent.along + agent.speed * dt);
  const pose = pointAlong(agent.path, agent.along);
  [agent.x, agent.z, agent.heading] = [pose.x, pose.z, pose.heading];
  agent.signal = signalOf(world, agent);
  if (agent.along >= agent.path.length - 0.01) agent.done = true;
}
