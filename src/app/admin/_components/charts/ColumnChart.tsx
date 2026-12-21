import type { Point } from '../../_lib/stats/days';
import { SERIES } from '../../_lib/stats/colors';
import { niceMax } from './axis';
import { PlotFrame } from './PlotFrame';
import { edgeOf, Tooltip } from './Tooltip';

type ColumnChartProps = {
  points: Point[];
  label: string;
  color?: string;
  /** One colour per column (same order as `points`), instead of one `color` for all. */
  colors?: string[];
  height?: number;
};

/** One column per day (or month); hover or Tab onto a column for its exact number. */
export function ColumnChart(props: ColumnChartProps) {
  const { points, label, color = SERIES, colors, height = 168 } = props;
  const top = niceMax(Math.max(0, ...points.map((point) => point.value)));
  const gap = points.length > 45 ? 'gap-px' : 'gap-[2px]';
  return (
    <figure aria-label={label}>
      <PlotFrame top={top} points={points} height={height}>
        <ul className={`absolute inset-0 flex items-end ${gap}`}>
          {points.map((point, index) => (
            <li
              key={point.key}
              tabIndex={0}
              aria-label={point.tip}
              className="group relative flex h-full flex-1 items-end justify-center rounded-sm outline-none focus-visible:ring-1 focus-visible:ring-white/60"
            >
              <span className="absolute inset-0 rounded-sm bg-white/[0.04] opacity-0 transition-opacity group-hover:opacity-100" />
              <span
                className="relative w-full max-w-6 rounded-t-[4px] transition-[filter] group-hover:brightness-125"
                style={{
                  height: `${(point.value / top) * 100}%`,
                  minHeight: point.value > 0 ? 2 : 0,
                  background: colors?.[index] ?? color,
                }}
              />
              <Tooltip text={point.tip} edge={edgeOf(index, points.length)} />
            </li>
          ))}
        </ul>
      </PlotFrame>
    </figure>
  );
}
