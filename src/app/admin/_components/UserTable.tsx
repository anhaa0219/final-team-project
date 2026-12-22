import { formatMnt } from '@/lib/pricing';
import { CARD } from '../_lib/card';
import { formatDate } from '../_lib/format';
import { GiftButton } from './GiftButton';
import { USER_STATUS } from '../_lib/labels';
import type { UserRow } from '../_lib/summary';
import { StatusBadge } from './StatusBadge';

const HEADINGS = [
  'Хэрэглэгч',
  'Бүртгүүлсэн',
  'Идэвхтэй',
  'Түвшин',
  '800 тест',
  'Төлөв',
  'Авсан',
  'Хүртэл',
  'Үлдсэн',
  'Удаа',
  'Нийт',
  '',
];
const CELL = 'px-4 py-3 tabular-nums text-white/70 whitespace-nowrap';
/** The "+1 сар" column stays in view while the wide table scrolls sideways. */
const STICKY = 'sticky right-0 bg-[#17181b] shadow-[-12px_0_12px_-8px_rgba(0,0,0,0.6)]';

/** Everyone who signed up, newest first: progress, status, payments and the "+1 сар" gift. */
export function UserTable({ rows }: { rows: UserRow[] }) {
  if (rows.length === 0) {
    return <p className={`${CARD} px-5 py-6 text-sm text-white/60`}>Хэрэглэгч алга.</p>;
  }
  return (
    <div className={`${CARD} overflow-x-auto`}>
      <table className="w-full min-w-[1200px] text-left text-sm">
        <thead className="text-[11px] uppercase tracking-[0.15em] text-white/45">
          <tr>
            {HEADINGS.map((heading) => (
              <th
                key={heading || 'actions'}
                scope="col"
                className={`px-4 py-3 font-medium ${heading ? '' : STICKY}`}
              >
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
              <td className={CELL}>{row.questionsSolved} / 800</td>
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
              <td className={`px-4 py-3 ${STICKY}`}>
                {row.isAdmin ? (
                  <span className="text-xs text-white/30">—</span>
                ) : (
                  <GiftButton
                    userId={row.id}
                    name={row.name}
                    email={row.email}
                    accessUntil={
                      row.daysLeft === null ? null : (row.accessUntil?.getTime() ?? null)
                    }
                  />
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
