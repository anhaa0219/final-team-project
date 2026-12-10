// Kerbs: the outline of the asphalt, minus the edges shared between road pieces and the open road
// ends at the edge of the map.
import type { RoadMap, Rect } from './buildMap';
import { TILE } from './geometry';
import { onAsphalt } from './surface';

export type Segment = { x1: number; z1: number; x2: number; z2: number };

const STEP_M = 0.5;
const PROBE_M = 0.05;

function onCellBoundary(value: number): boolean {
  const offset = (((value + TILE / 2) % TILE) + TILE) % TILE;
  return offset < 1e-6 || TILE - offset < 1e-6;
}

/** The four edges, each with the outward direction. */
function edges(
  rect: Rect,
): { from: [number, number]; to: [number, number]; out: [number, number] }[] {
  return [
    { from: [rect.minX, rect.minZ], to: [rect.maxX, rect.minZ], out: [0, -1] },
    { from: [rect.maxX, rect.minZ], to: [rect.maxX, rect.maxZ], out: [1, 0] },
    { from: [rect.maxX, rect.maxZ], to: [rect.minX, rect.maxZ], out: [0, 1] },
    { from: [rect.minX, rect.maxZ], to: [rect.minX, rect.minZ], out: [-1, 0] },
  ];
}

export function kerbSegments(map: RoadMap): Segment[] {
  const segments: Segment[] = [];
  for (const rect of map.asphalt) {
    for (const { from, to, out } of edges(rect)) {
      const fixed = out[0] === 0 ? from[1] : from[0];
      if (onCellBoundary(fixed)) continue; // the road runs on past the map
      const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
      const steps = Math.max(1, Math.round(length / STEP_M));
      let start: number | null = null;
      const close = (end: number) => {
        if (start === null) return;
        const at = (t: number) => [
          from[0] + ((to[0] - from[0]) * t) / steps,
          from[1] + ((to[1] - from[1]) * t) / steps,
        ];
        const [x1, z1] = at(start);
        const [x2, z2] = at(end);
        if (end > start) segments.push({ x1, z1, x2, z2 });
        start = null;
      };
      for (let i = 0; i < steps; i++) {
        const t = (i + 0.5) / steps;
        const x = from[0] + (to[0] - from[0]) * t + out[0] * PROBE_M;
        const z = from[1] + (to[1] - from[1]) * t + out[1] * PROBE_M;
        const isEdge = !onAsphalt(map, x, z, 0);
        if (isEdge && start === null) start = i;
        if (!isEdge) close(i);
      }
      close(steps);
    }
  }
  return segments;
}
