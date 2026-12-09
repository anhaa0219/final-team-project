// Which stretch of Peace Avenue a lesson drives through. Visual only: the rules never read this.
import type { UbCity } from '@/components/backdrop/city/ubCity';

// The avenue's centre (curbs at -10.5 and 7 in the city frame) moved onto our centre line,
// so both curbs sit 8.75 m out and the lesson's two lanes run down the middle.
export const CITY_SHIFT_X = 1.75;
export const CURB_X = 8.75;
export const SIDEWALK_X = CURB_X + 0.6; // signs and the traffic light stand on the pavement
export const SCENERY_BEHIND = 150; // metres of street drawn behind the start (mirrors)
export const SCENERY_AHEAD = 500; // metres drawn past the finish, out to the fog
const SQUARE = 'Сүхбаатарын талбай';
const STEP_PER_LESSON = 173; // each lesson starts this much further along the avenue

export type PlacedChunk = { index: number; z: number };

/** Lesson 1 passes Sükhbaatar Square halfway; each later lesson shows another stretch. */
function startAlong(city: UbCity, roadLength: number, lessonNumber: number, span: number) {
  const room = Math.max(1, city.length - span);
  const squareS = city.labels.find(({ n }) => n === SQUARE)?.s ?? city.start;
  const first = squareS - SCENERY_BEHIND - roadLength / 2;
  const s = first + (lessonNumber - 1) * STEP_PER_LESSON;
  return ((s % room) + room) % room;
}

/** The chunks that cover the lesson's road, each with the z its group sits at. */
export function placeChunks(city: UbCity, roadLength: number, lessonNumber: number) {
  const span = SCENERY_BEHIND + roadLength + SCENERY_AHEAD;
  const startS = startAlong(city, roadLength, lessonNumber, span);
  const count = Math.round(city.length / city.chunk);
  const first = Math.floor(startS / city.chunk);
  const last = Math.min(count - 1, Math.floor((startS + span) / city.chunk));
  const placed: PlacedChunk[] = [];
  // A point `s` along the avenue lands at z = SCENERY_BEHIND - (s - startS).
  for (let index = first; index <= last; index++) {
    placed.push({ index, z: SCENERY_BEHIND - (index * city.chunk - startS) });
  }
  return placed;
}
