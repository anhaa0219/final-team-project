// Everything around the player in a chapter level, as pure state advanced in fixed steps.
import type { SimLevel, TrafficDef } from '@/lib/simLevels/types';
import type { RoadMap } from '../map/buildMap';
import { buildLevelMap } from '../map/levelMap';
import { backedAlong } from '../map/backedTracking';
import { projectOnPath } from '../map/route';
import { createAgent, driveAgent, TRAFFIC_STYLE, type Agent, type DriverStyle } from './driver';
import { createOfficers, stepOfficers, type OfficerState } from './officer';
import { createWalker, stepWalker, type Walker } from './walkers';

export type PlayerPose = { x: number; z: number; heading: number; speed: number };

export type World = {
  map: RoadMap;
  level: SimLevel;
  time: number;
  player: Agent; // the player's planned route, tracked from the real car
  agents: Agent[];
  walkers: Walker[];
  conflicts: Map<string, { atA: number; atB: number } | null>;
  officers: Map<string, OfficerState>; // by junction id
};

/** How the ghost drives a level when it makes no mistake. */
export function carefulStyle(level: SimLevel): DriverStyle {
  const speedKmh = level.capKmh !== undefined ? level.capKmh - 5 : level.limitKmh + 40;
  return { ...TRAFFIC_STYLE, speedKmh, limitOffsetKmh: -5, timeGapS: 2 };
}

/** Sirens, their escorted convoy and trains keep going: no lights, no giving way. A yellow
 *  beacon (`def.beacon`: works, slow vehicle) is no priority: it drives like everyone else. */
function styleOf(def: TrafficDef): DriverStyle {
  const isPriority = def.siren === true || def.escort === true || def.kind === 'train';
  const style = { ...TRAFFIC_STYLE, speedKmh: def.speedKmh };
  return isPriority ? { ...style, obeysLights: false, obeysOfficer: false, yields: false } : style;
}

export function createWorld(level: SimLevel): World {
  const map = buildLevelMap(level);
  const player = createAgent(map, {
    id: 'player',
    kind: 'player',
    route: level.player,
    style: carefulStyle(level),
  });
  player.active = true;
  return {
    map,
    level,
    time: 0,
    player,
    agents: (level.traffic ?? []).map((def) =>
      createAgent(map, {
        id: def.id,
        kind: def.kind,
        route: def.route,
        style: styleOf(def),
        startS: def.delayS,
        startAtPlayerM: def.startAtPlayerM,
        stopAtM: def.stopAtM,
        // a train never stops for cars; a convoy keeps together behind its siren
        siren: def.siren === true || def.escort === true || def.kind === 'train',
        hazard: def.hazard,
        goAfterS: def.goAfterS,
        passFirst: def.passFirst,
        keepSide: def.keepSide,
        beacon: def.beacon,
        slowPastKmh: def.slowPastKmh,
      }),
    ),
    walkers: (level.walkers ?? []).map((def) => createWalker(map, def, level.player.dir)),
    conflicts: new Map(),
    officers: createOfficers(map),
  };
}

/** Moves the player's tracker to the real car (searching near where it was). */
export function syncPlayer(world: World, pose: PlayerPose): void {
  const player = world.player;
  let hit = projectOnPath(player.path, pose.x, pose.z, player.along - 10, player.along + 30);
  if (hit.distance > 5) hit = projectOnPath(player.path, pose.x, pose.z);
  [player.x, player.z, player.heading, player.speed] = [pose.x, pose.z, pose.heading, pose.speed];
  player.along = player.path.backing ? backedAlong(player.path, pose, player.along) : hit.along;
}

export function stepWorld(world: World, pose: PlayerPose, dt: number): void {
  world.time += dt;
  syncPlayer(world, pose);
  stepOfficers(world);
  const everyone = [world.player, ...world.agents];
  for (const agent of world.agents) driveAgent(world, agent, everyone, dt);
  for (const walker of world.walkers) stepWalker(world, walker, dt);
}
