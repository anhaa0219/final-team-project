// The painted lines of parking bays, shared by the 3D scene and the drawings from above.
import type { Bay, Pose } from '@/lib/simLevels/parking/types';

const LINE_WIDTH_M = 0.12;

export type PaintedLine = Pose & { width: number; length: number };

/** Both long sides of every bay, plus its two ends when `boxed`. */
export function bayLines(bays: Bay[], boxed = false): PaintedLine[] {
  return bays.flatMap(({ x, z, heading, width, length }) => {
    const [sin, cos] = [Math.sin(heading), Math.cos(heading)];
    const sides = [-width / 2, width / 2].map((side) => ({
      x: x + cos * side,
      z: z + sin * side,
      heading,
      width: LINE_WIDTH_M,
      length,
    }));
    if (!boxed) return sides;
    const ends = [-length / 2, length / 2].map((ahead) => ({
      x: x + sin * ahead,
      z: z - cos * ahead,
      heading,
      width: width + LINE_WIDTH_M,
      length: LINE_WIDTH_M,
    }));
    return [...sides, ...ends];
  });
}
