// A top-down outline of a level for the briefing: the asphalt and the player's route as SVG data.
import type { SimLevel } from '@/lib/simLevels/types';
import { buildMap } from './map/buildMap';
import { routePath } from './map/route';

export type RouteSketch = {
  viewBox: string;
  roads: { x: number; y: number; width: number; height: number }[];
  route: string; // SVG path data
  start: { x: number; y: number };
  end: { x: number; y: number };
};

const PAD_M = 6;

export function routeSketch(level: SimLevel): RouteSketch {
  const map = buildMap(level.tiles, level.limitKmh);
  const path = routePath(map, level.player);
  const minX = Math.min(...map.asphalt.map((r) => r.minX)) - PAD_M;
  const maxX = Math.max(...map.asphalt.map((r) => r.maxX)) + PAD_M;
  const minZ = Math.min(...map.asphalt.map((r) => r.minZ)) - PAD_M;
  const maxZ = Math.max(...map.asphalt.map((r) => r.maxZ)) + PAD_M;
  const points = path.points;
  return {
    viewBox: `${minX} ${minZ} ${maxX - minX} ${maxZ - minZ}`,
    roads: map.asphalt.map((r) => ({
      x: r.minX,
      y: r.minZ,
      width: r.maxX - r.minX,
      height: r.maxZ - r.minZ,
    })),
    route: points
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.z.toFixed(1)}`)
      .join(' '),
    start: { x: points[0].x, y: points[0].z },
    end: { x: points[points.length - 1].x, y: points[points.length - 1].z },
  };
}
