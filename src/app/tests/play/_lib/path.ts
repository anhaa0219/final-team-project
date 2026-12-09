import type { PathStep } from '@/app/tests/_lib/types';

type PathPoint = { x: number; z: number };
export type BuiltPath = { points: PathPoint[]; cumulative: number[]; length: number };
type PathPose = PathPoint & { angle: number };

// Шулуун хэсэг ба квадрат муруйгаас (q — хяналтын цэг) цэгүүдийн жагсаалт үүсгэнэ
export function buildPath(steps: PathStep[]): BuiltPath {
  const points: PathPoint[] = [];
  let prev: PathPoint = { x: 0, z: 0 };
  for (const step of steps) {
    if (Array.isArray(step)) {
      prev = { x: step[0], z: step[1] };
      points.push(prev);
      continue;
    }
    const [cx, cz] = step.q;
    const [tx, tz] = step.to;
    for (let i = 1; i <= 24; i++) {
      const t = i / 24;
      const u = 1 - t;
      points.push({
        x: u * u * prev.x + 2 * u * t * cx + t * t * tx,
        z: u * u * prev.z + 2 * u * t * cz + t * t * tz,
      });
    }
    prev = { x: tx, z: tz };
  }
  const cumulative = [0];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    cumulative.push(cumulative[i - 1] + Math.hypot(b.x - a.x, b.z - a.z));
  }
  return { points, cumulative, length: cumulative[cumulative.length - 1] };
}

// d метрийн зайд байрлах цэг ба чиглэл (0 = хойд зүг рүү)
export function poseAt(path: BuiltPath, distance: number): PathPose {
  const d = Math.max(0, Math.min(path.length, distance));
  let i = 1;
  while (i < path.cumulative.length - 1 && path.cumulative[i] < d) i++;
  const a = path.points[i - 1];
  const b = path.points[i] ?? a;
  const segment = path.cumulative[i] - path.cumulative[i - 1] || 1;
  const t = (d - path.cumulative[i - 1]) / segment;
  return {
    x: a.x + (b.x - a.x) * t,
    z: a.z + (b.z - a.z) * t,
    angle: Math.atan2(b.x - a.x, -(b.z - a.z)),
  };
}
