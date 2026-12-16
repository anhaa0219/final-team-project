// The traffic officer (ЗХД "Замын хөдөлгөөн зохицуулах дохио"): his signal beats lights and signs.
// Arms to the sides or down: straight and right from his sides. Right arm forward: every way from
// his left, only right from his chest. Arm up: everyone stops if they can (like amber).
import type { OfficerPose } from '@/lib/questions/types';
import type { CrossTile, Dir, OfficerPhase, Turn } from '@/lib/simLevels/types';
import type { Crosswalk, Movement, RoadMap } from '../map/buildMap';
import { crossIdOf } from '../map/buildMap';
import { opposite, turnTo, arrowTurn } from '../map/geometry';
import { walkersMayCross } from './lights';
import type { World } from './world';

export type OfficerCall = 'go' | 'stop' | 'amber';
export type OfficerState = {
  phases: OfficerPhase[];
  index: number;
  since: number;
  canStop: boolean;
};

const PLAYER_BRAKE = 4; // m/s² — a driver this far from the line when the arm goes up can stop

export function officerSays(pose: OfficerPose, facing: Dir, travel: Dir, turn: Turn): OfficerCall {
  if (pose === 'up') return 'amber';
  if (pose === 'point') return 'stop';
  const arm = opposite(travel);
  const fromLeft = arm === turnTo(facing, 'left');
  const fromRight = arm === turnTo(facing, 'right');
  const fromChest = arm === facing;
  if (pose === 'forward') return fromLeft || (fromChest && turn === 'right') ? 'go' : 'stop';
  return (fromLeft || fromRight) && turn !== 'left' ? 'go' : 'stop';
}

function officerTile(map: RoadMap, crossId: string): CrossTile | null {
  const tile = map.tiles.find((t) => t.kind === 'cross' && crossIdOf(t) === crossId);
  return tile?.kind === 'cross' && tile.control === 'officer' ? tile : null;
}

export function createOfficers(map: RoadMap): Map<string, OfficerState> {
  const officers = new Map<string, OfficerState>();
  for (const tile of map.tiles) {
    if (tile.kind !== 'cross' || tile.control !== 'officer' || !tile.officer?.length) continue;
    officers.set(crossIdOf(tile), { phases: tile.officer, index: 0, since: 0, canStop: true });
  }
  return officers;
}

/** Moves each officer on to his next signal when its time is up or the player reached the mark. */
export function stepOfficers(world: World): void {
  const front = world.player.along + world.player.halfLength;
  for (const [crossId, state] of world.officers) {
    const phase = state.phases[state.index];
    if (state.index >= state.phases.length - 1) continue;
    const timeUp = phase.seconds !== undefined && world.time - state.since >= phase.seconds;
    const reached = phase.untilPlayerM !== undefined && front >= phase.untilPlayerM;
    if (!timeUp && !reached) continue;
    state.index += 1;
    state.since = world.time;
    const crossing = world.player.path.crossings.find((c) => c.movement.crossId === crossId);
    const speed = world.player.speed;
    state.canStop = !crossing || (speed * speed) / (2 * PLAYER_BRAKE) < crossing.stopM - front;
  }
}

export function officerAt(world: World, crossId: string): OfficerPhase | null {
  const state = world.officers.get(crossId);
  return state ? state.phases[state.index] : null;
}

/** The officer's call for this movement, or null when no officer stands at its junction. */
export function officerCall(world: World, movement: Movement): OfficerCall | null {
  const phase = officerAt(world, movement.crossId);
  return phase
    ? officerSays(phase.pose, phase.facing, movement.from, arrowTurn(movement.turn))
    : null;
}

export function officerCanStop(world: World, crossId: string): boolean {
  return world.officers.get(crossId)?.canStop ?? true;
}

export function isOfficerJunction(map: RoadMap, crossId: string): boolean {
  return officerTile(map, crossId) !== null;
}

/** May walkers step onto this junction crosswalk? At an officer: only while its road is stopped. */
export function walkerSignal(world: World, zebra: Crosswalk): boolean {
  if (!zebra.crossId) return true;
  const phase = officerAt(world, zebra.crossId);
  if (!phase) return walkersMayCross(world.level.light, zebra.axis, world.time);
  const travels: Dir[] = zebra.axis === 'ns' ? ['e', 'w'] : ['n', 's'];
  return travels.every((dir) => officerSays(phase.pose, phase.facing, dir, 'straight') !== 'go');
}
