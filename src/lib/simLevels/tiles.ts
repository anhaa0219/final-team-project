// Small helpers to lay out level maps.
import type { CrossTile, RoadTile, Tile, TileSign } from './types';

/** Road tiles running north at column 0, one per row. */
export function column(rows: number[], extra: Partial<RoadTile> = {}): RoadTile[] {
  return rows.map((row) => ({ kind: 'road', at: [0, row], axis: 'ns', ...extra }));
}

/** A junction at [0, row] with arms: south down to row 0, north, west and east `arm` tiles long. */
export function plus(
  row: number,
  cross: Omit<CrossTile, 'kind' | 'at'>,
  { arm = 2, lanes }: { arm?: number; lanes?: 1 | 2 | 3 } = {},
): Tile[] {
  const range = (from: number, to: number) =>
    Array.from({ length: to - from + 1 }, (_, i) => from + i);
  return [
    { kind: 'cross', at: [0, row], lanes, ...cross },
    ...column(range(0, row - 1), { lanes }),
    ...column(range(row + 1, row + arm), { lanes }),
    ...[...range(-arm, -1), ...range(1, arm)].map((col): RoadTile => ({
      kind: 'road',
      at: [col, row],
      axis: 'ew',
      lanes,
    })),
  ];
}

/** A T junction: `plus` without the arm towards `missing` ('n' ends the player's road there). */
export function tee(
  row: number,
  cross: Omit<CrossTile, 'kind' | 'at'>,
  missing: 'n' | 'e' | 'w',
  options: { arm?: number; lanes?: 1 | 2 | 3 } = {},
): Tile[] {
  const keep = (tile: Tile) => {
    const [col, r] = tile.at;
    if (missing === 'n') return !(col === 0 && r > row);
    return missing === 'e' ? !(col > 0) : !(col < 0);
  };
  return plus(row, cross, options).filter(keep);
}

/** Puts signs on the tile at `cell`. */
export function signAt(tiles: Tile[], [col, row]: [number, number], signs: TileSign[]): Tile[] {
  return tiles.map((tile) =>
    tile.at[0] === col && tile.at[1] === row
      ? { ...tile, signs: [...(tile.signs ?? []), ...signs] }
      : tile,
  );
}

/** Sets extra fields on the tiles of the given rows (column 0). */
export function withRows(tiles: Tile[], rows: number[], extra: Partial<RoadTile>): Tile[] {
  return tiles.map((tile) =>
    tile.kind === 'road' && tile.at[0] === 0 && rows.includes(tile.at[1])
      ? { ...tile, ...extra }
      : tile,
  );
}

/** Column 0 over `rows`, crossing a railway that runs east–west at `railRow`. */
export function railAcross(rows: number[], railRow: number): Tile[] {
  const rails = [-3, -2, -1, 1, 2, 3].map((col): Tile => ({
    kind: 'road',
    at: [col, railRow],
    axis: 'ew',
    rail: true,
  }));
  return [
    ...column(rows.filter((row) => row !== railRow)),
    { kind: 'cross', at: [0, railRow], control: 'main', mainAxis: 'ew' },
    ...rails,
  ];
}

/** Sets extra fields on every east–west road tile (the cross road of a `plus` / `tee`). */
export function withCrossRoad(tiles: Tile[], extra: Partial<RoadTile>): Tile[] {
  return tiles.map((tile) =>
    tile.kind === 'road' && tile.axis === 'ew' ? { ...tile, ...extra } : tile,
  );
}

/** Column 0 up to a right-hand bend at [0, `row`] (no junction: the road just turns), then east. */
export function bendRight(row: number): Tile[] {
  const range = (count: number) => Array.from({ length: count }, (_, i) => i);
  return signAt(
    [
      ...column(range(row)),
      { kind: 'cross', at: [0, row], control: 'none', bend: true },
      ...[1, 2, 3, 4].map((col): Tile => ({ kind: 'road', at: [col, row], axis: 'ew' })),
    ],
    [0, row - 1],
    [{ type: 'bend', dir: 'n' }],
  );
}

/** Column 0 up to an S bend: right at [0, `row`], one tile east, left at [2, `row`], then north on
 *  column 2 for `after` tiles. "Аюултай тойруунууд" (1.12) warns of it both ways. */
export function sBend(row: number, after = 4): Tile[] {
  const range = (from: number, count: number) => Array.from({ length: count }, (_, i) => from + i);
  return signAt(
    signAt(
      [
        ...column(range(0, row)),
        { kind: 'cross', at: [0, row], control: 'none', bend: true },
        { kind: 'road', at: [1, row], axis: 'ew' },
        { kind: 'cross', at: [2, row], control: 'none', bend: true },
        ...range(row + 1, after).map((r): Tile => ({ kind: 'road', at: [2, r], axis: 'ns' })),
      ],
      [0, row - 1],
      [{ type: 'doubleBend', dir: 'n' }],
    ),
    [2, row + 1],
    [{ type: 'doubleBend', dir: 's' }],
  );
}
