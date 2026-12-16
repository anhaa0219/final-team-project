// Rules about hills and roundabouts: going down a steep hill, let the one coming up round an
// obstacle go; round a roundabout's island only the way its arrows show.
import { cellAt, cellCentre, cellKey, boxHalfOf, ISLAND_M } from '../map/geometry';
import { ringTurn } from '../map/ring';
import { uphillPasses } from '../traffic/hills';
import type { Rule } from './context';

export const YIELD_UPHILL = 'Уруудаж явахдаа өгсөж буй тээврийн хэрэгсэлд зам тавьсангүй.';
export const AGAINST_RING = 'Тойргийг сумны эсрэг чиглэлд тойрлоо.';

const CLIMBER_SOON_M = 25; // the climber is about to pull out (or already round the obstacle)
const AGAINST_SINE = 0.5; // clearly going round the island clockwise
const MOVING_MS = 1;

/** Driving down into the stretch where someone coming up goes round an obstacle. */
export const yieldUphill: Rule = ({ world, front }) => {
  const passes = uphillPasses(world, world.player.path, front, CLIMBER_SOON_M);
  const isMeeting = passes.some(
    ({ climber, fromM, toM }) => climber !== world.player && front >= fromM && front <= toM,
  );
  return isMeeting ? YIELD_UPHILL : null;
};

/** On a roundabout's ring (not its island) going round clockwise. */
export const ringWay: Rule = ({ world, car }) => {
  const cell = cellAt(car.x, car.z);
  const tile = world.map.byCell.get(cellKey(cell));
  if (tile?.kind !== 'cross' || !tile.round || car.vLong < MOVING_MS) return null;
  const centre = cellCentre(cell);
  const [dx, dz] = [car.x - centre.x, car.z - centre.z];
  const half = boxHalfOf(tile);
  if (Math.abs(dx) > half || Math.abs(dz) > half || Math.hypot(dx, dz) < ISLAND_M) return null;
  return ringTurn(tile, car.x, car.z, car.heading) > AGAINST_SINE ? AGAINST_RING : null;
};
