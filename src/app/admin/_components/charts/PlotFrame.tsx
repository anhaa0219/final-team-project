import type { ReactNode } from 'react';
import type { Point } from '../../_lib/stats/days';
import { compact } from './axis';

/** Up to this many columns, every column gets its own x label. */
const FEW = 12;

type PlotFrameProps = {
  top: number;
  points: Point[];
  height: number;
  children: ReactNode;
};

/** Y ticks (0, half, top), hairline grid, the plot, then x labels (all, or first/middle/last). */
export function PlotFrame({ top, points, height, children }: PlotFrameProps) {
  const ticks = [top, top / 2, 0];
  const middle = points[Math.floor((points.length - 1) / 2)];
  const labels = [points[0], middle, points.at(-1)].filter(
    (point, index, list): point is Point => !!point && list.indexOf(point) === index,
  );
  return (
    <div>
      <div className="flex">
        <div className="relative w-12 shrink-0" style={{ height }} aria-hidden>
          {ticks.map((tick, index) => (
            <span
              key={tick}
              className="absolute right-2 -translate-y-1/2 text-[10px] tabular-nums text-white/40"
              style={{ top: `${index * 50}%` }}
            >
              {compact(tick)}
            </span>
          ))}
        </div>
        <div className="relative flex-1" style={{ height }}>
          {[0, 50].map((top) => (
            <div
              key={top}
              className="absolute inset-x-0 h-px bg-white/[0.06]"
              style={{ top: `${top}%` }}
              aria-hidden
            />
          ))}
          <div className="absolute inset-x-0 bottom-0 h-px bg-white/20" aria-hidden />
          {children}
        </div>
      </div>
      {points.length <= FEW ? (
        <div
          className="ml-12 mt-2 flex gap-[2px] text-[10px] tabular-nums text-white/40"
          aria-hidden
        >
          {points.map((point) => (
            <span key={point.key} className="flex-1 truncate text-center">
              {point.label}
            </span>
          ))}
        </div>
      ) : (
        <div
          className="ml-12 mt-2 flex justify-between text-[10px] tabular-nums text-white/40"
          aria-hidden
        >
          {labels.map((point) => (
            <span key={point.key}>{point.label}</span>
          ))}
        </div>
      )}
    </div>
  );
}
