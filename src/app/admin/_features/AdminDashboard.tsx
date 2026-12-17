import { FeedbackList } from '../_components/FeedbackList';
import { FilterTabs, type FilterTab } from '../_components/FilterTabs';
import { PaymentTable } from '../_components/PaymentTable';
import { StatCards } from '../_components/StatCards';
import { UserTable } from '../_components/UserTable';
import {
  filterPayments,
  filterUsers,
  parsePaymentFilter,
  parseUserFilter,
  parseView,
} from '../_lib/filters';
import { PAYMENT_STATUS } from '../_lib/labels';
import { loadAdminData } from '../_lib/loadAdminData';
import { requireAdmin } from '../_lib/requireAdmin';

export type AdminSearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Admin-only: 404 for everyone else. Stats, then users, payments or feedback. */
export async function AdminDashboard({ searchParams }: { searchParams: AdminSearchParams }) {
  await requireAdmin();
  const [query, data] = await Promise.all([searchParams, loadAdminData()]);
  const view = parseView(query.view);
  const { stats } = data;
  const viewTabs: FilterTab[] = [
    { key: 'users', label: 'Хэрэглэгчид', href: '/admin' },
    { key: 'payments', label: 'Төлбөрүүд', href: '/admin?view=payments' },
    {
      key: 'feedback',
      label: `Санал хүсэлт (${data.feedback.length})`,
      href: '/admin?view=feedback',
    },
  ];
  const userFilter = parseUserFilter(query.status);
  const paymentFilter = parsePaymentFilter(query.payment);
  const userTabs: FilterTab[] = [
    { key: 'all', label: `Бүгд (${stats.signedUp})`, href: '/admin' },
    { key: 'paid', label: `Төлсөн (${stats.paid})`, href: '/admin?status=paid' },
    { key: 'ending', label: `Удахгүй дуусах (${stats.endingSoon})`, href: '/admin?status=ending' },
    { key: 'expired', label: `Хугацаа дууссан (${stats.expired})`, href: '/admin?status=expired' },
    { key: 'refunded', label: `Буцаасан (${stats.refunded})`, href: '/admin?status=refunded' },
    { key: 'free', label: `Үнэгүй (${stats.free})`, href: '/admin?status=free' },
    { key: 'admin', label: 'Админ', href: '/admin?status=admin' },
  ];
  const paymentTabs: FilterTab[] = [
    { key: 'all', label: `Бүгд (${data.payments.length})`, href: '/admin?view=payments' },
    ...(['pending', 'paid', 'failed', 'canceled', 'refunded'] as const).map((status) => ({
      key: status,
      label: PAYMENT_STATUS[status].label,
      href: `/admin?view=payments&payment=${status}`,
    })),
  ];
  return (
    <div className="space-y-6">
      <StatCards stats={stats} />
      {data.notices.length > 0 && (
        <ul className="space-y-1 rounded-2xl border border-brand-hot/40 bg-brand-hot/10 px-4 py-3 text-sm text-brand">
          {data.notices.map((notice) => (
            <li key={notice}>{notice}</li>
          ))}
        </ul>
      )}
      <FilterTabs tabs={viewTabs} active={view} label="Харагдац" />
      {view === 'users' && (
        <>
          <FilterTabs tabs={userTabs} active={userFilter} label="Төлөвөөр шүүх" />
          <UserTable rows={filterUsers(data.rows, userFilter, data.now)} />
        </>
      )}
      {view === 'payments' && (
        <>
          <FilterTabs tabs={paymentTabs} active={paymentFilter} label="Төлбөрийн төлөвөөр шүүх" />
          <PaymentTable payments={filterPayments(data.payments, paymentFilter)} />
        </>
      )}
      {view === 'feedback' && <FeedbackList items={data.feedback} />}
    </div>
  );
}
