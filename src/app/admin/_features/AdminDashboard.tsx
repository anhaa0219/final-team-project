import { loadAdminData } from '../_lib/loadAdminData';
import { requireAdmin } from '../_lib/requireAdmin';
import { filterRows, parseTierFilter } from '../_lib/summary';
import { StatCards } from '../_components/StatCards';
import { TierTabs } from '../_components/TierTabs';
import { UserTable } from '../_components/UserTable';

export type AdminSearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Admin-only: 404 for everyone else. Stats, the tier filter and the users table. */
export async function AdminDashboard({ searchParams }: { searchParams: AdminSearchParams }) {
  await requireAdmin();
  const [{ tier }, data] = await Promise.all([searchParams, loadAdminData()]);
  const filter = parseTierFilter(tier);
  const rows = filterRows(data.rows, filter);
  return (
    <div className="space-y-6">
      <StatCards stats={data.stats} />
      {data.notices.length > 0 && (
        <ul className="space-y-1 rounded-2xl border border-brand-hot/40 bg-brand-hot/10 px-4 py-3 text-sm text-brand">
          {data.notices.map((notice) => (
            <li key={notice}>{notice}</li>
          ))}
        </ul>
      )}
      <TierTabs active={filter} stats={data.stats} />
      <UserTable rows={rows} />
    </div>
  );
}
