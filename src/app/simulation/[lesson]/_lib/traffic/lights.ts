// Fixed-time traffic lights: north–south green, yellow 3 s, all red 1 s, then east–west.
import type { Axis, Dir, LightDef, RouteTurn, Turn } from '@/lib/simLevels/types';
import { arrowTurn, axisOf } from '../map/geometry';
import type { LightPhase } from '../world';

const YELLOW_S = 3;
const ALL_RED_S = 1;

function phaseOfAxis(def: LightDef, axis: Axis, time: number): LightPhase {
  const half = def.greenS + YELLOW_S + ALL_RED_S;
  const cycle = half * 2;
  const t = (((time + def.offsetS) % cycle) + cycle) % cycle;
  const local = axis === 'ns' ? t : (t + half) % cycle;
  if (local < def.greenS) return 'green';
  if (local < def.greenS + YELLOW_S) return 'yellow';
  return 'red';
}

/** Whole seconds until the light facing `dir` changes colour (the countdown beside it); at least 1. */
export function lightRemaining(def: LightDef, dir: Dir, time: number): number {
  const half = def.greenS + YELLOW_S + ALL_RED_S;
  const cycle = half * 2;
  const t = (((time + def.offsetS) % cycle) + cycle) % cycle;
  const local = axisOf(dir) === 'ns' ? t : (t + half) % cycle;
  const end =
    local < def.greenS ? def.greenS : local < def.greenS + YELLOW_S ? def.greenS + YELLOW_S : cycle;
  return Math.max(1, Math.ceil(end - local - 1e-9));
}

/** The light facing traffic travelling `dir`; a level without lights is always green. */
export function lightFor(def: LightDef | undefined, dir: Dir, time: number): LightPhase {
  if (!def || def.flashing) return 'green'; // flashing yellow: signs and priority rules decide
  return phaseOfAxis(def, axisOf(dir), time);
}

/** The extra green arrow facing traffic travelling `dir`, if it is lit (main light red). */
export function arrowFor(def: LightDef | undefined, dir: Dir, time: number): Turn | null {
  if (!def?.arrow || axisOf(dir) !== 'ns') return null;
  return phaseOfAxis(def, 'ns', time) === 'red' ? def.arrow : null;
}

/** May this movement go now: green, or red with its own arrow lit? */
export function lightAllows(
  def: LightDef | undefined,
  dir: Dir,
  turn: RouteTurn,
  time: number,
): boolean {
  const phase = lightFor(def, dir, time);
  return phase === 'green' || (phase === 'red' && arrowFor(def, dir, time) === arrowTurn(turn));
}

/** Pedestrians walking along `axis` may cross while traffic along that axis has green. */
export function walkersMayCross(def: LightDef | undefined, axis: Axis, time: number): boolean {
  if (!def || def.flashing) return true;
  return phaseOfAxis(def, axis, time) === 'green';
}
