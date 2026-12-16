// A dirt road meeting a paved one with no sign to say otherwise: the paved road is the main road
// (ЗХД: хучилттай зам шороон замаас давуу). A priority sign the level puts there rules instead,
// e.g. "Тэгш эрхт замын огтлолцол" makes it an equal junction whatever the surface.
import type { CrossTile, Dir } from '@/lib/simLevels/types';
import { PRIORITY_SIGNS } from '../map/autoSigns';
import type { RoadMap } from '../map/buildMap';
import { cellKey, neighbour, opposite } from '../map/geometry';
import type { JunctionRules } from './priority';

const DIRS: Dir[] = ['n', 'e', 's', 'w'];

/** Does the level itself put a priority sign at this junction or on a road leading into it? */
function hasPrioritySign(map: RoadMap, tile: CrossTile): boolean {
  return DIRS.some((dir) => {
    const cells = [tile.at, neighbour(tile.at, opposite(dir))];
    return cells.some((cell) =>
      (map.byCell.get(cellKey(cell))?.signs ?? []).some(
        (sign) => sign.dir === dir && PRIORITY_SIGNS.includes(sign.type),
      ),
    );
  });
}

/** The rules of an unsigned junction where dirt and paved arms meet: the paved arms are main. */
export function pavedMainRules(map: RoadMap, tile: CrossTile): JunctionRules | null {
  if (tile.control !== 'none' || tile.round) return null;
  const arms = DIRS.flatMap((dir) => {
    const arm = map.byCell.get(cellKey(neighbour(tile.at, dir)));
    return arm ? [{ dir, isDirt: arm.kind === 'road' && arm.surface === 'dirt' }] : [];
  });
  const paved = arms.filter((arm) => !arm.isDirt).map((arm) => arm.dir);
  if (paved.length === 0 || paved.length === arms.length) return null;
  if (hasPrioritySign(map, tile)) return null;
  return { control: 'main', mainArms: paved };
}
