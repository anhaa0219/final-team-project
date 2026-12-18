import type { AdminData } from '../_lib/loadAdminData';
import { buildStats } from '../_lib/stats/buildStats';
import { FeedbackStats } from './stats/FeedbackStats';
import { LearningStats } from './stats/LearningStats';
import { MoneyStats } from './stats/MoneyStats';
import { UsersStats } from './stats/UsersStats';

/** The Статистик view: users and activity, payments, learning, feedback. Admins left out. */
export function StatsView({ data, rangeDays }: { data: AdminData; rangeDays: number }) {
  const stats = buildStats({
    rows: data.rows,
    payments: data.payments,
    passes: data.passes,
    feedback: data.feedback,
    visits: data.visits,
    now: data.now,
    rangeDays,
  });
  return (
    <div className="space-y-10">
      <UsersStats users={stats.users} learning={stats.learning} rangeDays={rangeDays} />
      <MoneyStats money={stats.money} rangeDays={rangeDays} />
      <LearningStats learning={stats.learning} rangeDays={rangeDays} />
      <FeedbackStats feedback={stats.feedback} rangeDays={rangeDays} />
    </div>
  );
}
