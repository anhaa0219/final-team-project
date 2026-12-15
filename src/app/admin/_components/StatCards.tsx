import { formatMnt } from '@/lib/pricing';
import { PANEL } from '@/lib/ui';
import type { AdminStats } from '../_lib/summary';

/** The headline numbers: users by status, money in and out, and new this week. */
export function StatCards({ stats }: { stats: AdminStats }) {
  const cards = [
    { label: 'Бүртгүүлсэн', value: String(stats.signedUp) },
    { label: 'Төлсөн (идэвхтэй)', value: String(stats.paid) },
    { label: 'Үнэгүй', value: String(stats.free) },
    { label: 'Хугацаа дууссан', value: String(stats.expired) },
    { label: 'Буцаасан', value: String(stats.refunded) },
    { label: 'Удахгүй дуусах', value: String(stats.endingSoon) },
    { label: 'Цэвэр орлого', value: formatMnt(stats.netRevenueMnt) },
    { label: 'Буцаасан дүн', value: formatMnt(stats.refundedTotalMnt) },
    { label: '7 хоногт шинэ', value: `+${stats.newThisWeek}` },
  ];
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-9">
      {cards.map((card) => (
        <li key={card.label} className={`${PANEL} px-4 py-3`}>
          <p className="text-[11px] uppercase tracking-[0.15em] text-white/50">{card.label}</p>
          <p className="mt-1 font-display text-2xl font-black tabular-nums">{card.value}</p>
        </li>
      ))}
    </ul>
  );
}
