import { AdminNav, type NavItem } from '../_components/AdminNav';
import { FeedbackList } from '../_components/FeedbackList';
import { FilterTabs } from '../_components/FilterTabs';
import { PageHeader } from '../_components/PageHeader';
import { type AdminView, parseRange, parseView } from '../_lib/filters';
import { loadAdminData } from '../_lib/loadAdminData';
import { requireAdmin } from '../_lib/requireAdmin';
import { PaymentsView } from './PaymentsView';
import { PlacementSection } from './PlacementSection';
import { StatsView } from './StatsView';
import { UsersView } from './UsersView';

export type AdminSearchParams = Promise<Record<string, string | string[] | undefined>>;

const HEADINGS: Record<AdminView, { title: string; description: string }> = {
  stats: {
    title: 'Статистик',
    description: 'Сайтын бүх үзүүлэлт нэг дор. Админууд тоонд ороогүй.',
  },
  users: {
    title: 'Хэрэглэгчид',
    description: 'Бүртгүүлсэн бүх хүн, шинэ нь эхэндээ. "+1 сар" нь 30 хоногийн эрх бэлэглэнэ.',
  },
  payments: { title: 'Төлбөрүүд', description: 'Wire.mn төлбөр ба бэлгийн сар, шинэ нь эхэндээ.' },
  feedback: { title: 'Санал хүсэлт', description: 'Хэрэглэгчдийн бичсэн мессеж, шинэ нь эхэндээ.' },
  placement: {
    title: 'Түвшин тест',
    description: 'Идэвхтэй хэрэглэгч, түвшин тогтоох тестийн дүн, хэн ямар оноо авсан.',
  },
};

/** Admin-only (404 for everyone else): the section nav, then the open section. */
export async function AdminDashboard({ searchParams }: { searchParams: AdminSearchParams }) {
  await requireAdmin();
  const [query, data] = await Promise.all([searchParams, loadAdminData()]);
  const view = parseView(query.view);
  const range = parseRange(query.range);
  const items: NavItem[] = [
    { view: 'stats', label: 'Статистик', href: '/admin' },
    { view: 'users', label: 'Хэрэглэгчид', href: '/admin?view=users', count: data.rows.length },
    {
      view: 'payments',
      label: 'Төлбөрүүд',
      href: '/admin?view=payments',
      count: data.payments.length,
    },
    {
      view: 'feedback',
      label: 'Санал хүсэлт',
      href: '/admin?view=feedback',
      count: data.feedback.length,
    },
    {
      view: 'placement',
      label: 'Түвшин тест',
      href: '/admin?view=placement',
      count: data.placements.length,
    },
  ];
  const rangeTabs = (['7', '30', '90'] as const).map((days) => ({
    key: days,
    label: `${days} хоног`,
    href: days === '30' ? '/admin' : `/admin?range=${days}`,
  }));
  return (
    <div className="lg:flex">
      <AdminNav items={items} active={view} updatedAt={data.now} />
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 lg:px-10 lg:py-10">
        <div className="mx-auto max-w-[1400px]">
          <PageHeader
            {...HEADINGS[view]}
            actions={
              view === 'stats' && <FilterTabs tabs={rangeTabs} active={range} label="Хугацаа" />
            }
          />
          {data.notices.length > 0 && (
            <ul className="mb-6 space-y-1 rounded-xl border border-brand-hot/40 bg-brand-hot/10 px-4 py-3 text-sm text-brand">
              {data.notices.map((notice) => (
                <li key={notice}>{notice}</li>
              ))}
            </ul>
          )}
          {view === 'stats' && <StatsView data={data} rangeDays={Number(range)} />}
          {view === 'users' && <UsersView data={data} status={query.status} />}
          {view === 'payments' && <PaymentsView data={data} payment={query.payment} />}
          {view === 'feedback' && <FeedbackList items={data.feedback} />}
          {view === 'placement' && <PlacementSection data={data} level={query.level} />}
        </div>
      </main>
    </div>
  );
}
