import { Color } from 'three';
import { BLEND_SECONDS, SCENARIO_SECONDS, SCENARIOS, type Mood, type Scenario } from './scenarios';

/** A Mood with every hex string turned into a reusable three.js Color. */
type Live<T> = {
  [K in keyof T]: T[K] extends string ? Color : T[K] extends number ? number : Live<T[K]>;
};
export type LiveMood = Live<Mood>;

export type Atmosphere = {
  mood: LiveMood; // blended values, written once per frame, read by everything in the scene
  current: number; // index into SCENARIOS
  next: number;
  blend: number; // 0..1 cross-fade from current to next
  clockMinutes: number;
  offset: number; // seconds added to the timeline (used to jump to a scenario)
};

type Node = Record<string, unknown>;
const isNode = (value: unknown): value is Node => typeof value === 'object' && value !== null;
const scratch = new Color();

function toLive(source: Node): Node {
  const live: Node = {};
  for (const [key, value] of Object.entries(source)) {
    if (typeof value === 'string') live[key] = new Color(value);
    else if (isNode(value)) live[key] = toLive(value);
    else live[key] = value;
  }
  return live;
}

function blendNode(out: Node, from: Node, to: Node, t: number) {
  for (const key of Object.keys(from)) {
    const [a, b, target] = [from[key], to[key], out[key]];
    if (typeof a === 'number' && typeof b === 'number') out[key] = a + (b - a) * t;
    else if (typeof a === 'string' && typeof b === 'string' && target instanceof Color) {
      target.set(a).lerp(scratch.set(b), t);
    } else if (isNode(a) && isNode(b) && isNode(target)) blendNode(target, a, b, t);
  }
}

/** One shared atmosphere for the whole page: the 3D scene writes it, the clock overlay reads it. */
export const atmosphere: Atmosphere = {
  mood: toLive(SCENARIOS[0].mood) as LiveMood,
  current: 0,
  next: 1,
  blend: 0,
  clockMinutes: SCENARIOS[0].clock[0],
  offset: 0,
};

const smooth = (t: number) => t * t * (3 - 2 * t);

/** Moves the timeline to `seconds` and blends the mood. Call once per frame. */
export function advanceAtmosphere(seconds: number) {
  const cycle = SCENARIO_SECONDS * SCENARIOS.length;
  const time = (((seconds + atmosphere.offset) % cycle) + cycle) % cycle;
  const current = Math.floor(time / SCENARIO_SECONDS);
  const local = time - current * SCENARIO_SECONDS;
  const next = (current + 1) % SCENARIOS.length;
  const fade = (local - (SCENARIO_SECONDS - BLEND_SECONDS)) / BLEND_SECONDS;
  const blend = smooth(Math.min(1, Math.max(0, fade)));
  const [start, end] = SCENARIOS[current].clock;

  atmosphere.current = current;
  atmosphere.next = next;
  atmosphere.blend = blend;
  atmosphere.clockMinutes = start + ((end - start) * local) / SCENARIO_SECONDS;
  blendNode(atmosphere.mood as Node, SCENARIOS[current].mood, SCENARIOS[next].mood, blend);
}

/** Freezes the atmosphere on one scenario with no cycling (the lessons drive in a fixed mood). */
export function holdScenario(index: number) {
  const scenario = SCENARIOS[index];
  atmosphere.current = atmosphere.next = index;
  atmosphere.blend = 0;
  atmosphere.clockMinutes = scenario.clock[0];
  blendNode(atmosphere.mood as Node, scenario.mood, scenario.mood, 0);
}

/** The scenario the viewer mostly sees right now (switches halfway through a cross-fade). */
export function visibleScenario(): Scenario {
  return SCENARIOS[atmosphere.blend > 0.5 ? atmosphere.next : atmosphere.current];
}

/** Clock shown to the viewer; jumps to the next scenario's start halfway through the fade. */
export function visibleMinutes(): number {
  if (atmosphere.blend <= 0.5) return atmosphere.clockMinutes;
  return SCENARIOS[atmosphere.next].clock[0] + (atmosphere.blend - 0.5) * 6;
}

/** Shifts the timeline so `index` starts fading in right now. */
export function jumpToScenario(index: number, nowSeconds: number) {
  const target = index * SCENARIO_SECONDS - BLEND_SECONDS * 0.6;
  const cycle = SCENARIO_SECONDS * SCENARIOS.length;
  const shown = (((nowSeconds + atmosphere.offset) % cycle) + cycle) % cycle;
  atmosphere.offset += target - shown;
}

export const nowSeconds = () => performance.now() / 1000;
