// Giving way at a junction: who has priority over whom for the movement a road user is about to
// make, and whether that someone will reach the shared spot soon. Traffic and the judge share it.
import type { CrossTile } from '@/lib/simLevels/types';
import type { RouteCrossing } from '../map/route';
import { arrowTurn } from '../map/geometry';
import type { Agent } from './driver';
import { arrowFor, lightFor } from './lights';
import { officerCall } from './officer';
import { conflictBetween, yieldsTo, type JunctionRules } from './priority';
import { pavedMainRules } from './surfacePriority';
import type { World } from './world';

const YIELD_WINDOW_S = 4;
const IN_BOX_M = 0.5;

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

export function crossTileOf(world: World, crossId: string): CrossTile | null {
  const tile = world.map.tiles.find(
    (t) => t.kind === 'cross' && `x${t.at[0]},${t.at[1]}` === crossId,
  );
  return tile?.kind === 'cross' ? tile : null;
}

/** The rules a junction runs on now: flashing yellow lights leave it to its signs. */
export function rulesAt(world: World, tile: CrossTile): JunctionRules {
  const paved = pavedMainRules(world.map, tile);
  if (paved) return paved;
  const isFlashing = tile.control === 'light' && world.level.light?.flashing === true;
  const hasMain = tile.mainAxis !== undefined || tile.mainArms !== undefined;
  const control = isFlashing ? (hasMain ? 'main' : 'none') : tile.control;
  return { control, mainAxis: tile.mainAxis, mainArms: tile.mainArms };
}

/** It is already inside the junction box: whoever is clearing the junction goes first. */
function isInBox(other: Agent, theirs: RouteCrossing): boolean {
  return other.along + other.halfLength > theirs.startM + IN_BOX_M;
}

/** Does `other` (making `theirs`) go before `agent` making `next` at this junction? */
function goesFirst(
  world: World,
  tile: CrossTile,
  agent: Agent,
  next: RouteCrossing,
  other: Agent,
  theirs: RouteCrossing,
): boolean {
  if (other.siren || isInBox(other, theirs)) return true;
  if (tile.round) return false; // the ring goes first, the rest enter in turn
  const mine = next.movement;
  const isBikeAlongside =
    other.kind === 'bike' &&
    mine.turn === 'right' &&
    theirs.movement.from === mine.from &&
    theirs.movement.turn === 'straight';
  if (isBikeAlongside) return true;
  const rules = rulesAt(world, tile);
  const { light } = world.level;
  // On a green arrow (main light red) everyone else on the move goes first.
  const isOnArrow =
    rules.control === 'light' &&
    lightFor(light, mine.from, world.time) === 'red' &&
    arrowFor(light, mine.from, world.time) === arrowTurn(mine.turn);
  if (!isOnArrow && !yieldsTo(mine, theirs.movement, rules)) return false;
  if (rules.control === 'light' && lightFor(light, theirs.movement.from, world.time) === 'red') {
    return false;
  }
  return rules.control !== 'officer' || officerCall(world, theirs.movement) === 'go';
}

/** Someone with priority over `agent` at `next` will be at the shared spot within `windowS`. */
export function mustYield(
  world: World,
  agent: Agent,
  next: RouteCrossing,
  windowS = YIELD_WINDOW_S,
): boolean {
  const tile = crossTileOf(world, next.movement.crossId);
  if (!tile || tile.bend) return false;
  for (const other of [world.player, ...world.agents]) {
    if (other === agent || !other.active || other.done) continue;
    const theirs = other.path.crossings.find(
      (c) =>
        c.movement.crossId === next.movement.crossId && other.along - other.halfLength < c.endM,
    );
    if (!theirs || !goesFirst(world, tile, agent, next, other, theirs)) continue;
    const conflict = conflictAlong(world, next.connectorId, theirs.connectorId);
    if (!conflict) continue;
    const spot = theirs.startM + conflict.atB;
    if (other.along - other.halfLength > spot + 1) continue; // already past it
    if (etaTo(other, spot) < windowS) return true;
  }
  return false;
}
