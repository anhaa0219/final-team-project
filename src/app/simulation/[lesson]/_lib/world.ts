// Moving things in the lesson (other cars, pedestrian, traffic light) as pure functions of time,
// so the scene and the rule checker always agree on where everything is.
import { LANE_WIDTH, type Scenario } from './scenarios';

export const ROAD_HALF_WIDTH = LANE_WIDTH;
export const CAR_HALF_LENGTH = 2.18; // CarConcept: 4.36 m long
export const CAR_HALF_WIDTH = 1.0; // body width without mirrors
export const ZEBRA_DEPTH = 4;
const PEDESTRIAN_SPEED = 1.2;
const PEDESTRIAN_START_X = -6;
const EVENT_TRIGGER_DISTANCE = { pedestrian: 45, 'traffic-light': 60 };
const YELLOW_SECONDS = 3;

export type LightPhase = 'green' | 'yellow' | 'red';

export type Point = { x: number; z: number };

/** Position of oncoming car `index`, or null while it is off the visible stretch of road. */
export function oncomingCar(scenario: Scenario, index: number, time: number): Point | null {
  const z = -110 - index * 55 + scenario.oncomingSpeed * time;
  if (z > 30 || z < -scenario.roadLength - 80) return null;
  return { x: -LANE_WIDTH / 2, z };
}

export function oncomingCars(scenario: Scenario, time: number): Point[] {
  return Array.from({ length: scenario.oncomingCars }, (_, i) =>
    oncomingCar(scenario, i, time),
  ).filter((car): car is Point => car !== null);
}

/** Pedestrian lessons: starts walking. Traffic-light lessons: light changes. Both once the player is close. */
export function shouldEventStart(scenario: Scenario, playerFrontZ: number): boolean {
  if (scenario.template !== 'pedestrian' && scenario.template !== 'traffic-light') return false;
  return playerFrontZ - scenario.lineZ < EVENT_TRIGGER_DISTANCE[scenario.template];
}

/** Green until the player is near, then yellow, then red for `redSeconds`, then green again. */
export function lightPhase(scenario: Scenario, startTime: number | null, time: number): LightPhase {
  if (scenario.template !== 'traffic-light' || startTime === null) return 'green';
  const since = time - startTime;
  if (since < YELLOW_SECONDS) return 'yellow';
  return since < YELLOW_SECONDS + scenario.redSeconds ? 'red' : 'green';
}

export function pedestrianPosition(
  scenario: Scenario,
  startTime: number | null,
  time: number,
): Point {
  const walked = startTime === null ? 0 : Math.max(0, time - startTime) * PEDESTRIAN_SPEED;
  return { x: PEDESTRIAN_START_X + walked, z: scenario.lineZ - ZEBRA_DEPTH / 2 - 1 };
}

export function isPedestrianOnRoad(pedestrian: Point): boolean {
  return Math.abs(pedestrian.x) < ROAD_HALF_WIDTH + 0.5;
}

/** Front-centre of the player's car. */
export function frontOf(x: number, z: number, heading: number): Point {
  return { x: x + Math.sin(heading) * CAR_HALF_LENGTH, z: z - Math.cos(heading) * CAR_HALF_LENGTH };
}
