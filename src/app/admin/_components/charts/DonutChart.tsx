import type { Part } from '../../_lib/stats/parts';

const SIZE = 180;
const STROKE = 26;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
/** Surface-coloured gap between slices, in px along the ring. */
const GAP = 2;

const percent = (value: number, total: number) =>
  total === 0 ? '0%' : `${Math.round((value / total) * 100)}%`;

/** A ring split into parts with the total in the middle, and a legend with count and share. */
export function DonutChart({ parts, label, unit }: { parts: Part[]; label: string; unit: string }) {
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  const shown = parts.filter((part) => part.value > 0);
  const lengths = shown.map((part) => (part.value / Math.max(total, 1)) * CIRCUMFERENCE);
  const slices = shown.map((part, index) => ({
    part,
    length: lengths[index] ?? 0,
    offset: lengths.slice(0, index).reduce((sum, length) => sum + length, 0),
  }));
  return (
    <figure
      aria-label={label}
      className="flex flex-col items-center gap-6 sm:flex-row sm:items-center"
    >
      <div className="relative shrink-0" style={{ width: SIZE, height: SIZE }}>
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="size-full -rotate-90">
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke="rgb(255 255 255 / 0.05)"
            strokeWidth={STROKE}
          />
          {slices.map(({ part, length, offset: start }) => (
            <circle
              key={part.key}
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke={part.color}
              strokeWidth={STROKE}
              strokeDasharray={`${Math.max(length - (shown.length > 1 ? GAP : 0), 0.5)} ${CIRCUMFERENCE}`}
              strokeDashoffset={-start}
              tabIndex={0}
              aria-label={`${part.label}: ${part.value} (${percent(part.value, total)})`}
              className="outline-none transition-opacity hover:opacity-80 focus-visible:opacity-80"
            >
              <title>{`${part.label}: ${part.value} (${percent(part.value, total)})`}</title>
            </circle>
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-semibold text-white">{total}</span>
          <span className="text-xs text-white/45">{unit}</span>
        </div>
      </div>
      <ul className="w-full min-w-0 flex-1 space-y-2">
        {parts.map((part) => (
          <li key={part.key} className="flex items-center gap-2.5 text-sm">
            <span className="size-2.5 shrink-0 rounded-[3px]" style={{ background: part.color }} />
            <span className="truncate text-white/65">{part.label}</span>
            <span className="ml-auto font-semibold tabular-nums text-white">{part.value}</span>
            <span className="w-10 text-right text-xs tabular-nums text-white/40">
              {percent(part.value, total)}
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
