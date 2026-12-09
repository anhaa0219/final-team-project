import type { UbCity, UbLabel } from './ubCity';

// Where the drive is along Peace Avenue, for the clock card and the camera. Written by the
// street every frame, read by anything that wants it (it is not React state on purpose).
export const AVENUE_NAME = 'Энхтайваны өргөн чөлөө';
const SQUARE = 'Сүхбаатарын талбай';
const NEAR = 150; // a place is "here" within this many metres along the route
const FOCUS = { before: 220, after: 40, ramp: 70 }; // where the camera turns to the square

// focus: 0…1 how much the camera turns to the square; squareX/Z: the square relative to the car.
export const routeState = { s: 0, place: '', focus: 0, squareX: 0, squareZ: 0 };

const ramp = (value: number) => Math.min(1, Math.max(0, value / FOCUS.ramp));

/** Updates position, the nearest named place and how much the camera should face the square. */
export function updateRoute(city: UbCity, travelled: number) {
  const s = ((travelled % city.length) + city.length) % city.length;
  routeState.s = s;
  let best: UbLabel | null = null;
  for (const label of city.labels) {
    const gap = Math.abs(label.s - s);
    if (gap < NEAR && Math.abs(label.x) < 260 && (!best || gap < Math.abs(best.s - s))) {
      best = label;
    }
  }
  const square = city.labels.find((label) => label.n === SQUARE);
  routeState.place = square && Math.abs(square.s - s) < NEAR ? SQUARE : (best?.n ?? '');
  if (!square) return;
  const toSquare = square.s - s;
  routeState.squareX = square.x;
  routeState.squareZ = -toSquare;
  routeState.focus = Math.min(ramp(FOCUS.before - toSquare), ramp(toSquare + FOCUS.after));
}
