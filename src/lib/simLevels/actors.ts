// Road users around the usual test junction (`plus(2)` / `tee(2)`), one line each.
import type { RouteDef, RouteTurn, TrafficDef } from './types';

/** Where the player sees them come from at the row-2 junction while driving north. */
export type Side = 'right' | 'left' | 'ahead';

const START: Record<Side, RouteDef> = {
  right: { at: [2, 2], dir: 'w' },
  left: { at: [-2, 2], dir: 'e' },
  ahead: { at: [0, 4], dir: 's' },
};

type Extra = Partial<Omit<TrafficDef, 'id' | 'route'>> & { turns?: RouteTurn[]; lane?: number };

/** A vehicle that sets off from `side` once the player is `startAtPlayerM` along the route. */
export function comes(
  side: Side,
  id: string,
  startAtPlayerM: number,
  extra: Extra = {},
): TrafficDef {
  const { turns, lane, ...rest } = extra;
  return {
    id,
    kind: 'car',
    speedKmh: 40,
    startAtPlayerM,
    ...rest,
    route: { ...START[side], turns, lane },
  };
}

/** A police car with its siren on and `escorts` convoy cars behind it, one tile apart, crossing the
 *  row-2 junction from `side` (lay it out with `plus(2, …, { arm: 2 + escorts })`). */
export function convoy(side: 'left' | 'right', startAtPlayerM: number, escorts = 2): TrafficDef[] {
  const sign = side === 'left' ? -1 : 1;
  return Array.from({ length: escorts + 1 }, (_, i): TrafficDef => {
    const route: RouteDef = { at: [sign * (2 + i), 2], dir: side === 'left' ? 'e' : 'w' };
    const car: TrafficDef = { id: 'police', kind: 'car', route, speedKmh: 50, startAtPlayerM };
    return i === 0 ? { ...car, siren: true } : { ...car, id: `convoy${i}`, escort: true };
  });
}
