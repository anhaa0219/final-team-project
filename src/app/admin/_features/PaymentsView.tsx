import { isGift } from '@/lib/gift';
import { FilterTabs, type FilterTab } from '../_components/FilterTabs';
import { PaymentTable } from '../_components/PaymentTable';
import { filterPayments, parsePaymentFilter, type PaymentFilter } from '../_lib/filters';
import { PAYMENT_STATUS } from '../_lib/labels';
import type { AdminData } from '../_lib/loadAdminData';

const STATUSES = ['paid', 'pending', 'failed', 'canceled', 'refunded'] as const;

/** Every payment and gift month, filtered from `?payment=`. */
export function PaymentsView({ data, payment }: { data: AdminData; payment: unknown }) {
  const filter = parsePaymentFilter(payment);
  const href = (key: PaymentFilter) =>
    key === 'all' ? '/admin?view=payments' : `/admin?view=payments&payment=${key}`;
  const count = (key: PaymentFilter) => filterPayments(data.payments, key).length;
  const tabs: FilterTab[] = [
    { key: 'all', label: 'Бүгд', href: href('all'), count: data.payments.length },
    ...STATUSES.map((status) => ({
      key: status,
      label: PAYMENT_STATUS[status].label,
      href: href(status),
      count: count(status),
    })),
    {
      key: 'gift',
      label: 'Бэлэг',
      href: href('gift'),
      count: data.payments.filter((row) => isGift(row.id)).length,
    },
  ];
  return (
    <div className="space-y-4">
      <FilterTabs tabs={tabs} active={filter} label="Төлбөрийн төлөвөөр шүүх" />
      <PaymentTable payments={filterPayments(data.payments, filter)} />
    </div>
  );
}
