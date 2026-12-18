import { inkOn } from '../../_lib/stats/colors';
import type { Part } from '../../_lib/stats/parts';
import { Tooltip } from './Tooltip';

/** Too narrow a block prints no share: its number stays in the legend and the tooltip. */
const MIN_LABELLED_SHARE = 0.09;

/** One whole split into parts (28px, 2px gaps), share printed inside, then a legend with counts. */
export function SegmentedBar({ parts, label }: { parts: Part[]; label: string }) {
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  const shown = parts.filter((part) => part.value > 0);
  const percent = (value: number) => `${Math.round((value / Math.max(total, 1)) * 100)}%`;
  return (
    <figure aria-label={label}>
      {total === 0 ? (
        <div className="flex h-7 items-center rounded-[4px] bg-white/[0.04] px-3 text-xs text-white/40">
          Өгөгдөл алга
        </div>
      ) : (
        <ul className="flex h-7 gap-[2px]">
          {shown.map((part, index) => (
            <li
              key={part.key}
              tabIndex={0}
              aria-label={`${part.label}: ${part.value} (${percent(part.value)})`}
              className="group relative flex min-w-1 basis-0 items-center rounded-[4px] px-2 outline-none focus-visible:ring-1 focus-visible:ring-white/70"
              style={{ flexGrow: part.value, background: part.color }}
            >
              {part.value / total >= MIN_LABELLED_SHARE && (
                <span className="text-[11px] font-semibold" style={{ color: inkOn(part.color) }}>
                  {percent(part.value)}
                </span>
              )}
              <Tooltip
                text={`${part.label} · ${part.value} (${percent(part.value)})`}
                edge={index === 0 ? 'start' : index === shown.length - 1 ? 'end' : 'middle'}
              />
            </li>
          ))}
        </ul>
      )}
      <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">
        {parts.map((part) => (
          <li key={part.key} className="flex items-center gap-2 text-xs">
            <span className="size-2.5 shrink-0 rounded-[3px]" style={{ background: part.color }} />
            <span className="truncate text-white/55">{part.label}</span>
            <span className="ml-auto font-semibold tabular-nums text-white">{part.value}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
