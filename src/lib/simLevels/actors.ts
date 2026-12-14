// Road users around the usual test junction (`plus(2)` / `tee(2)`), one line each.
import type { RouteDef, TrafficDef, Turn } from './types';

/** Where the player sees them come from at the row-2 junction while driving north. */
export type Side = 'right' | 'left' | 'ahead';

const START: Record<Side, RouteDef> = {
  right: { at: [2, 2], dir: 'w' },
  left: { at: [-2, 2], dir: 'e' },
  ahead: { at: [0, 4], dir: 's' },
};

type Extra = Partial<Omit<TrafficDef, 'id' | 'route'>> & { turns?: Turn[]; lane?: number };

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
