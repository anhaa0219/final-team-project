// Who is on the pavements: where each person is, which way they go, how tall they are, and
// whether they stroll, walk alongside a friend or stand by a shop window. Seeded, so it is the
// same on every visit.
import { FRONT, ROAD, seeded } from '../city/cityPlan';

export const UMBRELLAS = ['#1d1f24', '#7a1d2b', '#1f3d6b', '#2d5a3a', '#6b6f75', '#b8860b'];
const STANDING_CHANCE = 0.22;
const PAIR_CHANCE = 0.3;
const PAIR_GAP = 0.7; // metres between two people walking side by side

export type Walker = {
  x: number;
  z: number;
  direction: 1 | -1; // +1 walks towards +z
  speed: number; // m/s, 0 while standing
  facing: number; // rotation about y
  model: number;
  scale: number; // body height relative to the model
  standing: boolean;
  umbrella: string | null;
};

type Random = () => number;
const pick = <T>(items: T[], random: Random) => items[Math.floor(random() * items.length)];
// The models already differ in height; this only nudges each copy a little either way.
const height = (random: Random) => 0.96 + random() * 0.08;

/** A person standing at the shop windows (facing them) or at the curb (facing the street). */
function stander(right: boolean, z: number, random: Random, models: number): Walker {
  const atWindow = random() < 0.6;
  const side = right ? 1 : -1;
  const shopEdge = right ? FRONT.right : FRONT.left;
  const curb = right ? ROAD.right : ROAD.left;
  const x = atWindow ? shopEdge - side * 0.8 : curb + side * 1.2;
  const towardsShops = right ? Math.PI / 2 : -Math.PI / 2;
  return {
    x,
    z,
    direction: 1,
    speed: 0,
    facing: atWindow ? towardsShops : -towardsShops,
    model: Math.floor(random() * models),
    scale: height(random),
    standing: true,
    umbrella: random() < 0.75 ? pick(UMBRELLAS, random) : null,
  };
}

function stroller(right: boolean, z: number, random: Random, models: number): Walker {
  const [inner, outer] = right
    ? [ROAD.right + 1.6, FRONT.right - 1.6]
    : [FRONT.left + 1.6, ROAD.left - 1.6];
  const direction = random() < 0.5 ? 1 : -1;
  return {
    x: inner + random() * (outer - inner),
    z,
    direction,
    speed: 1.0 + random() * 0.6,
    facing: direction === 1 ? 0 : Math.PI,
    model: Math.floor(random() * models),
    scale: height(random),
    standing: false,
    umbrella: random() < 0.75 ? pick(UMBRELLAS, random) : null,
  };
}

/** `count` people spread over `span` metres of both pavements. */
export function planWalkers(count: number, span: number, models: number): Walker[] {
  const random = seeded(77);
  const walkers: Walker[] = [];
  while (walkers.length < count) {
    const right = random() < 0.5;
    const z = -random() * span;
    if (random() < STANDING_CHANCE) {
      walkers.push(stander(right, z, random, models));
      continue;
    }
    const walker = stroller(right, z, random, models);
    walkers.push(walker);
    if (walkers.length < count && random() < PAIR_CHANCE) {
      // A friend at the same pace, on the side with more pavement.
      const towardsMiddle = (right ? FRONT.right + ROAD.right : FRONT.left + ROAD.left) / 2;
      const gap = walker.x < towardsMiddle ? PAIR_GAP : -PAIR_GAP;
      walkers.push({
        ...walker,
        x: walker.x + gap,
        z: walker.z - 0.25,
        model: (walker.model + 1) % models,
        scale: height(random),
      });
    }
  }
  return walkers;
}
