// Rules about the driver's switches: seat belt, headlights at night, dipping the high beam.
import { projectOnPath } from '../map/route';
import { headingDelta } from '../cabin';
import type { Rule } from './context';

const MOVING_MS = 1.5;
const LIGHTS_GRACE_S = 2;
const GLARE_GRACE_S = 1;
const GLARE_RANGE_M = 150;

export const belt: Rule = ({ car, cabin }) =>
  !cabin.belt && Math.abs(car.vLong) > MOVING_MS ? 'Хамгаалах бүс зүүлгүй хөдөллөө.' : null;

export const headlights: Rule = ({ car, cabin, dt, level }, state) => {
  const isDark = level.night === true && cabin.lights === 'off' && car.vLong > MOVING_MS;
  state.darkS = isDark ? state.darkS + dt : 0;
  return state.darkS > LIGHTS_GRACE_S ? 'Шөнө гэрэл асаалгүй явлаа.' : null;
};

/** High beam while an oncoming car is in front within 150 m. */
export const dipBeam: Rule = ({ world, car, cabin, front, dt }, state) => {
  const isOncoming = world.agents.some((agent) => {
    if (!agent.active || agent.done) return false;
    if (Math.abs(headingDelta(car.heading, agent.heading)) < 2.5) return false;
    const hit = projectOnPath(world.player.path, agent.x, agent.z, front, front + GLARE_RANGE_M);
    return hit.distance < 10;
  });
  state.glareS = cabin.lights === 'high' && isOncoming ? state.glareS + dt : 0;
  return state.glareS > GLARE_GRACE_S ? 'Эсрэг машинд холын гэрлээ унтраасангүй.' : null;
};
