// Checks the traffic rules every physics step. Pure: (scenario, state, previous memo) → next memo.
import type { Scenario } from './scenarios';
import { speedKmh, type VehicleState } from './vehicle';
import {
  CAR_HALF_LENGTH,
  CAR_HALF_WIDTH,
  ROAD_HALF_WIDTH,
  ZEBRA_DEPTH,
  frontOf,
  isPedestrianOnRoad,
  lightPhase,
  oncomingCars,
  pedestrianPosition,
  shouldEventStart,
} from './world';

export type LessonStatus = 'driving' | 'passed' | 'failed';

export type RuleMemo = {
  status: LessonStatus;
  reason: string;
  overSpeedSeconds: number;
  stoppedBeforeLine: boolean;
  passedLine: boolean;
  eventStart: number | null; // when the pedestrian started walking / the light started changing
};

export const START_MEMO: RuleMemo = {
  status: 'driving',
  reason: '',
  overSpeedSeconds: 0,
  stoppedBeforeLine: false,
  passedLine: false,
  eventStart: null,
};

const SPEED_TOLERANCE_KMH = 3;
const OVER_SPEED_GRACE_S = 1;
const STOP_ZONE_M = 5;

function fail(memo: RuleMemo, reason: string): RuleMemo {
  return { ...memo, status: 'failed', reason };
}

function hitsCar(car: VehicleState, other: { x: number; z: number }): boolean {
  return (
    Math.abs(car.x - other.x) < CAR_HALF_WIDTH * 2 &&
    Math.abs(car.z - other.z) < CAR_HALF_LENGTH * 2
  );
}

export function checkRules(
  scenario: Scenario,
  car: VehicleState,
  previous: RuleMemo,
  time: number,
  dt: number,
): RuleMemo {
  if (previous.status !== 'driving') return previous;
  const memo = { ...previous };
  const front = frontOf(car.x, car.z, car.heading);
  const speed = speedKmh(car);

  if (Math.abs(car.x) > ROAD_HALF_WIDTH + 0.6) return fail(memo, 'Зорчих хэсгээс гарлаа.');
  if (car.x - CAR_HALF_WIDTH < -0.3) return fail(memo, 'Төв шугамыг давж эсрэг урсгал руу орлоо.');
  if (oncomingCars(scenario, time).some((other) => hitsCar(car, other))) {
    return fail(memo, 'Өөр тээврийн хэрэгсэлтэй мөргөлдлөө.');
  }

  memo.overSpeedSeconds =
    speed > scenario.speedLimit + SPEED_TOLERANCE_KMH ? memo.overSpeedSeconds + dt : 0;
  if (memo.overSpeedSeconds > OVER_SPEED_GRACE_S) {
    return fail(memo, `Хурдны хязгаар (${scenario.speedLimit} км/ц) хэтрүүллээ.`);
  }

  if (memo.eventStart === null && shouldEventStart(scenario, front.z)) memo.eventStart = time;
  const distanceToLine = front.z - scenario.lineZ; // > 0 while the line is still ahead
  if (distanceToLine > 0 && distanceToLine < STOP_ZONE_M && speed < 1)
    memo.stoppedBeforeLine = true;
  const crossingLineNow = !memo.passedLine && distanceToLine <= 0;
  if (crossingLineNow) memo.passedLine = true;

  if (scenario.template === 'stop-sign' && crossingLineNow && !memo.stoppedBeforeLine) {
    return fail(memo, '"Зогс" тэмдгийн өмнө бүрэн зогссонгүй.');
  }
  if (crossingLineNow && lightPhase(scenario, memo.eventStart, time) === 'red') {
    return fail(memo, 'Улаан гэрлээр гарлаа.');
  }

  if (scenario.template === 'pedestrian') {
    const pedestrian = pedestrianPosition(scenario, memo.eventStart, time);
    if (Math.hypot(car.x - pedestrian.x, car.z - pedestrian.z) < 1.8)
      return fail(memo, 'Явган хүнийг мөргөлөө.');
    const onZebra = distanceToLine <= 0 && distanceToLine > -ZEBRA_DEPTH - CAR_HALF_LENGTH * 2;
    if (onZebra && isPedestrianOnRoad(pedestrian))
      return fail(memo, 'Явган хүнд зам тавьж өгсөнгүй.');
  }

  if (car.z < -scenario.roadLength) return { ...memo, status: 'passed', reason: 'Амжилттай!' };
  if (time > scenario.timeLimit) return fail(memo, 'Хугацаа дууслаа.');
  return memo;
}
