import { PANEL } from '@/lib/ui';
import { formatDate, formatMnt } from '../_lib/format';
import type { UserRow } from '../_lib/summary';
import { TierBadge } from './TierBadge';

const HEADINGS = [
  'Хэрэглэгч',
  'Бүртгүүлсэн',
  'Сүүлд идэвхтэй',
  'Хичээл',
  'Төлөв',
  'Сүүлийн төлбөр',
];

/** Everyone who signed up, newest first, with progress, tier and last Wire.mn payment. */
export function UserTable({ rows }: { rows: UserRow[] }) {
  if (rows.length === 0) {
    return <p className={`${PANEL} px-5 py-6 text-sm text-white/60`}>Хэрэглэгч алга.</p>;
  }
  return (
    <div className={`${PANEL} overflow-x-auto`}>
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="text-[11px] uppercase tracking-[0.15em] text-white/45">
          <tr>
            {HEADINGS.map((heading) => (
              <th key={heading} scope="col" className="px-4 py-3 font-medium">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {rows.map((row) => (
            <tr key={row.id} className="transition hover:bg-white/[0.03]">
              <td className="px-4 py-3">
                <p className="font-semibold">{row.name}</p>
                <p className="text-xs text-white/50">{row.email ?? '—'}</p>
              </td>
              <td className="px-4 py-3 tabular-nums text-white/70">{formatDate(row.createdAt)}</td>
              <td className="px-4 py-3 tabular-nums text-white/70">
                {formatDate(row.lastActiveAt)}
              </td>
              <td className="px-4 py-3 tabular-nums">{row.lessonsPassed}</td>
              <td className="px-4 py-3">
                <TierBadge tier={row.tier} />
              </td>
              <td className="px-4 py-3 tabular-nums text-white/70">
                {row.lastPayment
                  ? `${formatMnt(row.lastPayment.amountMnt)} · ${formatDate(row.lastPayment.paidAt)}`
                  : '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
