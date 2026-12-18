import { FilterTabs, type FilterTab } from '../_components/FilterTabs';
import { UserTable } from '../_components/UserTable';
import { filterUsers, parseUserFilter } from '../_lib/filters';
import type { AdminData } from '../_lib/loadAdminData';

/** Every user, filtered by status from `?status=`. */
export function UsersView({ data, status }: { data: AdminData; status: unknown }) {
  const { stats } = data;
  const filter = parseUserFilter(status);
  const href = (key: string) =>
    key === 'all' ? '/admin?view=users' : `/admin?view=users&status=${key}`;
  const tabs: FilterTab[] = [
    { key: 'all', label: 'Бүгд', count: stats.signedUp },
    { key: 'paid', label: 'Төлсөн', count: stats.paid },
    { key: 'gift', label: 'Бэлэг', count: stats.gift },
    { key: 'ending', label: 'Удахгүй дуусах', count: stats.endingSoon },
    { key: 'expired', label: 'Хугацаа дууссан', count: stats.expired },
    { key: 'refunded', label: 'Буцаасан', count: stats.refunded },
    { key: 'free', label: 'Үнэгүй', count: stats.free },
    { key: 'admin', label: 'Админ', count: data.rows.filter((row) => row.isAdmin).length },
  ].map((tab) => ({ ...tab, href: href(tab.key) }));
  return (
    <div className="space-y-4">
      <FilterTabs tabs={tabs} active={filter} label="Төлөвөөр шүүх" />
      <UserTable rows={filterUsers(data.rows, filter, data.now)} />
    </div>
  );
}
