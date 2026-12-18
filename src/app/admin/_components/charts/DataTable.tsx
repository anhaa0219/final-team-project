import type { Point } from '../../_lib/stats/days';

type DataTableProps = {
  heading: string;
  points: Point[];
  format?: (value: number) => string;
};

/** A chart's numbers as a plain table, folded away under "Хүснэгтээр харах". */
export function DataTable({ heading, points, format = String }: DataTableProps) {
  return (
    <details className="group mt-4 border-t border-white/[0.06] pt-3">
      <summary className="cursor-pointer list-none text-xs text-white/45 transition hover:text-white/80">
        <span className="group-open:hidden">Хүснэгтээр харах ↓</span>
        <span className="hidden group-open:inline">Хүснэгт нуух ↑</span>
      </summary>
      <div className="mt-3 max-h-64 overflow-y-auto">
        <table className="w-full text-left text-xs">
          <thead className="sticky top-0 bg-[#17181b] text-white/40">
            <tr>
              <th scope="col" className="py-1.5 font-medium">
                {heading}
              </th>
              <th scope="col" className="py-1.5 text-right font-medium">
                Тоо
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04] tabular-nums text-white/70">
            {points.map((point) => (
              <tr key={point.key}>
                <td className="py-1.5">{point.key}</td>
                <td className="py-1.5 text-right">{format(point.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
