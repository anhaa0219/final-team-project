// A road user driving its route: car-following (intelligent driver model), lights, giving way at
// junctions and to pedestrians. The same code drives traffic and the test ghost.
import type { RouteDef } from '@/lib/simLevels/types';
import type { RoadMap } from '../map/buildMap';
import { headingDelta } from '../cabin';
import {
  pointAlong,
  projectOnPath,
  routePath,
  type RouteCrossing,
  type RoutePath,
} from '../map/route';
import { hasStopSign } from '../map/autoSigns';
import { limitAt } from '../map/surface';
import { arrowFor, lightAllows, lightFor } from './lights';
import { officerCall } from './officer';
import { conflictBetween, yieldsTo } from './priority';
import { walkerBlocks } from './walkers';
import type { World } from './world';

export type AgentKind = 'car' | 'bus' | 'truck' | 'train' | 'player';

export type DriverStyle = {
  speedKmh: number; // cruising speed cap
  limitOffsetKmh: number; // drives at the limit plus this (careful drivers: negative)
  timeGapS: number;
  minGapM: number;
  obeysLights: boolean;
  obeysOfficer: boolean;
  yields: boolean; // gives way at junctions and to pedestrians
  haltsAtStop: boolean; // full stop at a "STOP" sign's line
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
};

export const HALF_LENGTH: Record<AgentKind, number> = {
  car: 2.2,
  bus: 5,
  truck: 5,
  train: 14,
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
};

const MAX_ACCEL = 1.5;
const COMFORT_BRAKE = 2.5;
const LOOK_AHEAD_M = 80;
const SAME_PATH_M = 1.6;
const YIELD_WINDOW_S = 4;
const TURN_SPEED = 5; // m/s through a junction turn
const SIGNAL_BEFORE_M = 40;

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
  };
}

/** Seconds until the front of `agent` reaches `alongM` on its path (0 if it is there). */
export function etaTo(agent: Agent, alongM: number): number {
  const distance = alongM - (agent.along + agent.halfLength);
  if (distance <= 0) return 0;
  if (agent.speed < 0.5) return distance < 3 ? 0 : Infinity;
  return distance / agent.speed;
}

function conflictAlong(world: World, mine: string, theirs: string) {
  const key = `${mine}|${theirs}`;
  if (!world.conflicts.has(key)) {
    const a = world.map.connectors.find((c) => c.id === mine);
    const b = world.map.connectors.find((c) => c.id === theirs);
    world.conflicts.set(key, a && b ? conflictBetween(a, b) : null);
  }
  return world.conflicts.get(key) ?? null;
}

/** Someone with priority over `agent` at `next` will be at the shared spot within `windowS`. */
export function mustYield(
  world: World,
  agent: Agent,
  next: RouteCrossing,
  windowS = YIELD_WINDOW_S,
): boolean {
  const tile = world.map.tiles.find(
    (t) => t.kind === 'cross' && `x${t.at[0]},${t.at[1]}` === next.movement.crossId,
  );
  if (!tile || tile.kind !== 'cross') return false;
  for (const other of [world.player, ...world.agents]) {
    if (other === agent || !other.active || other.done) continue;
    const theirs = other.path.crossings.find(
      (c) =>
        c.movement.crossId === next.movement.crossId && other.along - other.halfLength < c.endM,
    );
    if (!theirs) continue;
    // On a green arrow (main light red) everyone else on the move goes first.
    const isOnArrow =
      tile.control === 'light' &&
      lightFor(world.level.light, next.movement.from, world.time) === 'red' &&
      arrowFor(world.level.light, next.movement.from, world.time) === next.movement.turn;
    const hasPriority =
      other.siren ||
      isOnArrow ||
      yieldsTo(next.movement, theirs.movement, tile.control, tile.mainAxis);
    if (!hasPriority) continue;
    if (
      !other.siren &&
      tile.control === 'light' &&
      lightFor(world.level.light, theirs.movement.from, world.time) === 'red'
    )
      continue;
    if (!other.siren && tile.control === 'officer' && officerCall(world, theirs.movement) !== 'go')
      continue;
    const conflict = conflictAlong(world, next.connectorId, theirs.connectorId);
    if (!conflict) continue;
    const spot = theirs.startM + conflict.atB;
    if (other.along - other.halfLength > spot + 1) continue; // already past it
    if (etaTo(other, spot) < windowS) return true;
  }
  return false;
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
    if (crossing.movement.turn === 'straight' || agent.along > crossing.endM) continue;
    const toTurn = Math.max(0, crossing.startM - (agent.along + agent.halfLength));
    target = Math.min(target, Math.sqrt(TURN_SPEED * TURN_SPEED + 2 * 1.5 * toTurn));
  }
  return Math.max(target, 0.1);
}

function signalOf(agent: Agent): 'left' | 'right' | null {
  const front = agent.along + agent.halfLength;
  const turn = agent.path.crossings.find(
    (c) => front < c.endM && c.startM - front < SIGNAL_BEFORE_M,
  );
  if (turn && turn.movement.turn !== 'straight') return turn.movement.turn;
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
    agent.speed = cruiseSpeed(world, agent); // traffic enters the scene already moving
  }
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
  agent.signal = signalOf(agent);
  if (agent.along >= agent.path.length - 0.01) agent.done = true;
}
