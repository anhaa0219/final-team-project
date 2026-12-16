// Driveways beside column 0: the way into a yard, a filling station or a shop. The road keeps
// priority over everyone leaving the yard (ЗХД: from an adjacent area, give way to all).
import type { CrossTile, RoadTile, Tile } from './types';

/** Seen by the player driving north. */
export type DrivewaySide = 'left' | 'right';

type DrivewayExtra = {
  cross?: Partial<Omit<CrossTile, 'kind' | 'at'>>; // `footway`: walkers cross its mouth
  yard?: Partial<Omit<RoadTile, 'kind' | 'at'>>; // `living`: a yard of apartment blocks
};

/** Turns the column-0 road tile at `row` into a driveway on `side`: a yard tile beside the road
 *  and a junction box where the road is the main one. */
export function withDriveway(
  tiles: Tile[],
  row: number,
  side: DrivewaySide,
  { cross = {}, yard = {} }: DrivewayExtra = {},
): Tile[] {
  const yardTile: RoadTile = {
    kind: 'road',
    at: [side === 'left' ? -1 : 1, row],
    axis: 'ew',
    surface: 'yard',
    ...yard,
  };
  const swapped = tiles.map((tile): Tile => {
    if (tile.at[0] !== 0 || tile.at[1] !== row) return tile;
    const { lanes, signs } = tile;
    return { kind: 'cross', at: tile.at, control: 'main', mainAxis: 'ns', lanes, signs, ...cross };
  });
  return [...swapped, yardTile];
}

/** Every road tile a yard surface: a car park or a filling station's grounds (no right of way). */
export function asYard(tiles: Tile[]): Tile[] {
  return tiles.map((tile) => (tile.kind === 'road' ? { ...tile, surface: 'yard' } : tile));
}
