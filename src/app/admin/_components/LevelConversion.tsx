import { type LevelConversion as Conversion, LEVELS } from '../_lib/stats/placementStats';

const share = (part: number, whole: number) => (whole === 0 ? 0 : Math.round((part / whole) * 100));

/** Per result level: how many of those people bought a month after the test, as a share bar. */
export function LevelConversion({ rows }: { rows: Conversion[] }) {
  return (
    <ul aria-label="Түвшин бүрээр тестийн дараа төлсөн" className="space-y-4">
      {rows.map((row) => {
        const { label, color } = LEVELS[row.level];
        const percent = share(row.paid, row.total);
        return (
          <li key={row.level} title={`${label}: ${row.paid} / ${row.total} төлсөн (${percent}%)`}>
            <div className="mb-1.5 flex items-center gap-2.5 text-sm">
              <span className="size-2.5 shrink-0 rounded-[3px]" style={{ background: color }} />
              <span className="text-white/65">{label}</span>
              <span className="ml-auto tabular-nums text-white">
                {row.paid} / {row.total}
              </span>
              <span className="w-10 text-right text-xs tabular-nums text-white/40">{percent}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full"
                style={{ width: `${percent}%`, minWidth: row.paid > 0 ? 4 : 0, background: color }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
