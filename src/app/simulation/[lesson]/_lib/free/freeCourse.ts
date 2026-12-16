// The free drive as a Course: the city moves, stars are picked up, mistakes are counted. It never
// passes or fails; the driver ends it.
import { DRIVING } from '../course';
import { levelCourse, type LevelCourse } from '../levelCourse';
import { stepWorld } from '../traffic/world';
import { FREE_CITY, LAP_CROSSINGS, STARS } from './city';
import { createFreeRules } from './freeRules';
import { FREE_START, type FreeStore, type MistakeKind, type Notice } from './freeStore';
import { loopTraffic } from './freeTraffic';
import { trackPlayerPath } from './playerPath';
import { respawnPose } from './respawn';

const STAR_REACH_M = 3;
const DISTANCE_STEP_KM = 0.05;
const WORLD_STEP_S = 1 / 61; // the traffic moves every other physics step: lighter on phones

export function freeCourse(store: FreeStore): LevelCourse {
  const { world, start, limitKmh } = levelCourse(FREE_CITY);
  const keepMoving = loopTraffic(world, LAP_CROSSINGS);
  const trackPath = trackPlayerPath(world);
  const judge = createFreeRules(world);
  let [distanceKm, noticeId, waitingS] = [0, 0, 0];
  store.update(FREE_START);

  const notify = (kind: Notice['kind']): Notice => ({ id: ++noticeId, kind });
  const collect = (x: number, z: number) => {
    const { stars } = store.get();
    const found = STARS.findIndex(
      (star, i) => !stars.includes(i) && Math.hypot(star.x - x, star.z - z) < STAR_REACH_M,
    );
    if (found < 0) return;
    const collected = [...stars, found];
    const kind = collected.length === STARS.length ? 'allStars' : 'star';
    store.update({ stars: collected, notice: notify(kind) });
  };
  const record = (kind: MistakeKind, isMoved: boolean) => {
    const { mistakes, respawns } = store.get();
    store.update({
      mistakes: { ...mistakes, [kind]: (mistakes[kind] ?? 0) + 1 },
      notice: notify(kind),
      respawns: respawns + (isMoved ? 1 : 0),
    });
  };

  return {
    world,
    start,
    limitKmh,
    light: () => 'green', // the lights themselves are in the scene
    step: (car, cabin, _time, dt) => {
      trackPath(car, cabin);
      waitingS += dt;
      if (waitingS >= WORLD_STEP_S) {
        const pose = { x: car.x, z: car.z, heading: car.heading, speed: car.vLong };
        stepWorld(world, pose, waitingS);
        keepMoving();
        waitingS = 0;
      }
      distanceKm += (Math.abs(car.vLong) * dt) / 1000;
      if (distanceKm - store.get().distanceKm >= DISTANCE_STEP_KM) store.update({ distanceKm });
      collect(car.x, car.z);
      const mistake = judge(car, cabin, dt);
      if (!mistake) return DRIVING;
      const isMoved = mistake === 'crash' || mistake === 'offRoad';
      record(mistake, isMoved);
      return isMoved ? { ...DRIVING, moveTo: respawnPose(world, car) } : DRIVING;
    },
  };
}
