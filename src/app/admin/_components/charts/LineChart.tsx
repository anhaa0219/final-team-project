import type { Point } from '../../_lib/stats/days';
import { SERIES } from '../../_lib/stats/colors';
import { niceMax } from './axis';
import { PlotFrame } from './PlotFrame';
import { edgeOf, Tooltip } from './Tooltip';

type LineChartProps = { points: Point[]; label: string; color?: string; height?: number };

/** A 2px line over a faint wash; hover shows a guide, a dot and the day's number. */
export function LineChart({ points, label, color = SERIES, height = 168 }: LineChartProps) {
  const top = niceMax(Math.max(0, ...points.map((point) => point.value)));
  const step = points.length > 1 ? 100 / (points.length - 1) : 0;
  const coords = points.map((point, index) => `${index * step},${100 - (point.value / top) * 100}`);
  const line = `M${coords.join(' L')}`;
  const last = points.at(-1);
  return (
    <figure aria-label={label}>
      <PlotFrame top={top} points={points} height={height}>
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full overflow-visible"
          aria-hidden
        >
          <path d={`${line} L100,100 L0,100 Z`} fill={color} fillOpacity={0.1} />
          <path
            d={line}
            fill="none"
            stroke={color}
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {last && (
          <span
            className="absolute right-0 size-2.5 translate-x-1/2 translate-y-1/2 rounded-full ring-2 ring-[#17181b]"
            style={{ bottom: `${(last.value / top) * 100}%`, background: color }}
            aria-hidden
          />
        )}
        <ul className="absolute inset-0 flex">
          {points.map((point, index) => (
            <li
              key={point.key}
              tabIndex={0}
              aria-label={point.tip}
              className="group absolute inset-y-0 outline-none"
              style={{ left: `${(index - 0.5) * step}%`, width: `${step || 100}%` }}
            >
              <span className="absolute inset-y-0 left-1/2 w-px bg-white/25 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100" />
              <span
                className="absolute left-1/2 size-2.5 -translate-x-1/2 translate-y-1/2 rounded-full opacity-0 ring-2 ring-[#17181b] group-hover:opacity-100 group-focus-visible:opacity-100"
                style={{ bottom: `${(point.value / top) * 100}%`, background: color }}
              />
              <Tooltip text={point.tip} edge={edgeOf(index, points.length)} />
            </li>
          ))}
        </ul>
      </PlotFrame>
    </figure>
  );
}
