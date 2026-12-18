import type { ReactNode } from 'react';

type StatsSectionProps = { id: string; title: string; subtitle: string; children: ReactNode };

/** One group of the Статистик view: a heading with a hairline, then its tiles and charts. */
export function StatsSection({ id, title, subtitle, children }: StatsSectionProps) {
  return (
    <section aria-labelledby={id} className="scroll-mt-24 space-y-4">
      <header className="flex items-baseline justify-between gap-4 border-b border-white/[0.07] pb-3">
        <h2 id={id} className="text-base font-semibold text-white">
          {title}
        </h2>
        <p className="text-right text-xs text-white/40">{subtitle}</p>
      </header>
      {children}
    </section>
  );
}
