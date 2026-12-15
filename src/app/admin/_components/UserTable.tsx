import { formatMnt } from '@/lib/pricing';
import { PANEL } from '@/lib/ui';
import { formatDate } from '../_lib/format';
import { USER_STATUS } from '../_lib/labels';
import type { UserRow } from '../_lib/summary';
import { StatusBadge } from './StatusBadge';

const HEADINGS = [
  'Хэрэглэгч',
  'Бүртгүүлсэн',
  'Идэвхтэй',
  'Түвшин',
  'Төлөв',
  'Авсан',
  'Хүртэл',
  'Үлдсэн',
  'Удаа',
  'Нийт',
];
const CELL = 'px-4 py-3 tabular-nums text-white/70 whitespace-nowrap';

/** Everyone who signed up, newest first: progress, status and their payments in one line. */
export function UserTable({ rows }: { rows: UserRow[] }) {
  if (rows.length === 0) {
    return <p className={`${PANEL} px-5 py-6 text-sm text-white/60`}>Хэрэглэгч алга.</p>;
  }
  return (
    <div className={`${PANEL} overflow-x-auto`}>
      <table className="w-full min-w-[1000px] text-left text-sm">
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
              <td className={CELL}>{formatDate(row.createdAt)}</td>
              <td className={CELL}>{formatDate(row.lastActiveAt)}</td>
              <td className={CELL}>{row.lessonsPassed}</td>
              <td className="px-4 py-3">
                <StatusBadge {...USER_STATUS[row.status]} />
              </td>
              <td className={CELL}>{formatDate(row.boughtAt)}</td>
              <td className={CELL}>{formatDate(row.accessUntil)}</td>
              <td className={CELL}>{row.daysLeft === null ? '—' : `${row.daysLeft} хон`}</td>
              <td className={CELL}>{row.timesPaid}</td>
              <td className={CELL}>
                {formatMnt(row.totalPaidMnt)}
                {row.refundedMnt > 0 && (
                  <span className="ml-1 text-rose-300">
                    (буцаасан {formatMnt(row.refundedMnt)})
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
