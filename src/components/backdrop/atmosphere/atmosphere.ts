import { Color } from 'three';
import { SCENARIOS, type Mood } from './scenarios';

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
};

/** Freezes the atmosphere on one scenario: the lessons and the home page never cycle seasons. */
export function holdScenario(index: number) {
  const scenario = SCENARIOS[index];
  atmosphere.current = atmosphere.next = index;
  atmosphere.blend = 0;
  atmosphere.clockMinutes = scenario.clock[0];
  blendNode(atmosphere.mood as Node, scenario.mood, scenario.mood, 0);
}
