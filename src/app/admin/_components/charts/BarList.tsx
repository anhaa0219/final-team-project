import type { Point } from '../../_lib/stats/days';
import { SERIES } from '../../_lib/stats/colors';
import { compact } from './axis';

type BarListProps = { points: Point[]; label: string; color?: string };

/** Horizontal bars from one baseline, the number at each bar's tip. Long names get a full row. */
export function BarList({ points, label, color = SERIES }: BarListProps) {
  const top = Math.max(1, ...points.map((point) => point.value));
  return (
    <ul aria-label={label} className="space-y-1">
      {points.map((point) => (
        <li
          key={point.key}
          title={point.tip}
          className="grid grid-cols-[minmax(0,16rem)_1fr] items-center gap-3 rounded-md px-1 py-1 transition hover:bg-white/[0.04]"
        >
          <span className="truncate text-xs text-white/60">{point.label}</span>
          <span className="flex items-center gap-2">
            <span
              className="h-3 rounded-r-[4px]"
              style={{
                width: `${(point.value / top) * 100}%`,
                minWidth: point.value > 0 ? 2 : 0,
                background: color,
              }}
            />
            <span className="text-xs tabular-nums text-white/80">{compact(point.value)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
