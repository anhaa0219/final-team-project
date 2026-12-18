import { formatMnt } from '@/lib/pricing';
import { CARD } from '../_lib/card';
import { formatDate } from '../_lib/format';
import { PAYMENT_STATUS } from '../_lib/labels';
import type { PaymentView } from '../_lib/summary';
import { CancelGiftButton } from './CancelGiftButton';
import { RecheckButton } from './RecheckButton';
import { StatusBadge } from './StatusBadge';

const HEADINGS = [
  'Огноо',
  'Хэрэглэгч',
  'Дүн',
  'Төлөв',
  'Эхлэх',
  'Дуусах',
  'Буцаасан',
  'Wire id / өгсөн',
  '',
];
const CELL = 'px-4 py-3 tabular-nums text-white/70 whitespace-nowrap';

/** Every Wire.mn payment and gift month, newest first: re-read a payment from Wire, or take back a gift. */
export function PaymentTable({ payments }: { payments: PaymentView[] }) {
  if (payments.length === 0) {
    return <p className={`${CARD} px-5 py-6 text-sm text-white/60`}>Төлбөр алга.</p>;
  }
  return (
    <div className={`${CARD} overflow-x-auto`}>
      <table className="w-full min-w-[1000px] text-left text-sm">
        <thead className="text-[11px] uppercase tracking-[0.15em] text-white/45">
          <tr>
            {HEADINGS.map((heading) => (
              <th key={heading || 'actions'} scope="col" className="px-4 py-3 font-medium">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {payments.map((payment) => (
            <tr key={payment.id} className="transition hover:bg-white/[0.03]">
              <td className={CELL}>{formatDate(payment.createdAt)}</td>
              <td className="px-4 py-3">
                <p className="font-semibold">{payment.userName}</p>
                <p className="text-xs text-white/50">{payment.userEmail ?? '—'}</p>
              </td>
              <td className={CELL}>{payment.giftBy ? 'Бэлэг' : formatMnt(payment.amountMnt)}</td>
              <td className="px-4 py-3">
                {payment.giftBy && payment.status === 'paid' ? (
                  <StatusBadge label="Бэлэг" tone="gift" />
                ) : (
                  <StatusBadge {...PAYMENT_STATUS[payment.status]} />
                )}
              </td>
              <td className={CELL}>{formatDate(payment.accessFrom)}</td>
              <td className={CELL}>{formatDate(payment.accessUntil)}</td>
              <td className={CELL}>
                {payment.refundedMnt
                  ? `${formatMnt(payment.refundedMnt)} · ${formatDate(payment.refundedAt)}`
                  : '—'}
              </td>
              <td className="px-4 py-3 text-xs text-white/50">
                {payment.giftBy ? (
                  <span>өгсөн: {payment.giftBy}</span>
                ) : (
                  <span className="font-mono">{payment.id}</span>
                )}
              </td>
              <td className="px-4 py-3">
                {payment.giftBy === null && <RecheckButton paymentId={payment.id} />}
                {payment.giftBy !== null && payment.status === 'paid' && (
                  <CancelGiftButton paymentId={payment.id} userName={payment.userName} />
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
