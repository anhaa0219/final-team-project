import type { ReactNode } from 'react';
import type { Point } from '../../_lib/stats/days';
import { CARD } from '../../_lib/card';
import { DataTable } from './DataTable';

type ChartCardProps = {
  title: string;
  subtitle?: string;
  /** The headline number beside the title (the range's total, say). */
  figure?: string;
  /** Rows for "Хүснэгтээр харах": the same numbers as the chart, for screen readers and checking. */
  table?: { heading: string; points: Point[]; format?: (value: number) => string };
  className?: string;
  children: ReactNode;
};

/** One chart in a card: title, optional figure, the chart, then its numbers as a table. */
export function ChartCard({
  title,
  subtitle,
  figure,
  table,
  className = '',
  children,
}: ChartCardProps) {
  return (
    <section className={`flex flex-col ${CARD} p-5 ${className}`}>
      <header className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-white">{title}</h3>
          {subtitle && <p className="mt-0.5 text-xs text-white/45">{subtitle}</p>}
        </div>
        {figure && <p className="text-lg font-semibold text-white">{figure}</p>}
      </header>
      <div className="flex-1">{children}</div>
      {table && <DataTable {...table} />}
    </section>
  );
}
