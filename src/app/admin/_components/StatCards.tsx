import { PANEL } from '@/lib/ui';
import { formatMnt } from '../_lib/format';
import type { AdminStats } from '../_lib/summary';

/** The five headline numbers: signups, paid, free, revenue and new this week. */
export function StatCards({ stats }: { stats: AdminStats }) {
  const cards = [
    { label: 'Бүртгүүлсэн', value: String(stats.signedUp) },
    { label: 'Төлсөн', value: String(stats.paid) },
    { label: 'Үнэгүй', value: String(stats.free) },
    { label: 'Орлого', value: formatMnt(stats.revenueMnt) },
    { label: '7 хоногт шинэ', value: `+${stats.newThisWeek}` },
  ];
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {cards.map((card) => (
        <li key={card.label} className={`${PANEL} px-4 py-3`}>
          <p className="text-[11px] uppercase tracking-[0.2em] text-white/50">{card.label}</p>
          <p className="mt-1 font-display text-2xl font-black tabular-nums sm:text-3xl">
            {card.value}
          </p>
        </li>
      ))}
    </ul>
  );
}
