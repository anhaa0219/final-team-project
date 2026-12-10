// Small helpers to lay out level maps.
import type { CrossTile, RoadTile, Tile } from './types';

/** Road tiles running north at column 0, one per row. */
export function column(rows: number[], extra: Partial<RoadTile> = {}): RoadTile[] {
  return rows.map((row) => ({ kind: 'road', at: [0, row], axis: 'ns', ...extra }));
}

/** A junction at [0, row] with arms: south down to row 0, north, west and east `arm` tiles long. */
export function plus(
  row: number,
  cross: Omit<CrossTile, 'kind' | 'at'>,
  { arm = 2, lanes }: { arm?: number; lanes?: 1 | 2 } = {},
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

/** Sets extra fields on the tiles of the given rows (column 0). */
export function withRows(tiles: Tile[], rows: number[], extra: Partial<RoadTile>): Tile[] {
  return tiles.map((tile) =>
    tile.kind === 'road' && tile.at[0] === 0 && rows.includes(tile.at[1])
      ? { ...tile, ...extra }
      : tile,
  );
}
