import { ChartCard } from '../../_components/charts/ChartCard';
import { ColumnChart } from '../../_components/charts/ColumnChart';
import { LineChart } from '../../_components/charts/LineChart';
import { SegmentedBar } from '../../_components/charts/SegmentedBar';
import { StatTile } from '../../_components/charts/StatTile';
import { StatsSection } from '../../_components/StatsSection';
import type { LearningStats } from '../../_lib/stats/learningStats';
import type { UserStats } from '../../_lib/stats/userStats';

type UsersStatsProps = { users: UserStats; learning: LearningStats; rangeDays: number };

const share = (part: number, whole: number) =>
  whole === 0 ? '0%' : `${Math.round((part / whole) * 100)}%`;

/** Sign-ups, who is active, who stopped coming back. */
export function UsersStats({ users, learning, rangeDays }: UsersStatsProps) {
  const lastActivity = users.activity.map((part) => ({
    key: part.label,
    label: part.label,
    value: part.value,
    tip: `${part.label} · ${part.value}`,
  }));
  return (
    <StatsSection
      id="stats-users"
      title="Хэрэглэгч ба идэвх"
      subtitle="Clerk-ийн сүүлд орсон огноогоор"
    >
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <StatTile
          label="Нийт хэрэглэгч"
          value={String(users.total)}
          hint={`+${users.newInRange} сүүлийн ${rangeDays} хоногт`}
          accent
        />
        <StatTile
          label="Өнөөдөр идэвхтэй"
          value={String(users.activeToday)}
          hint={`${share(users.activeToday, users.total)} нь`}
        />
        <StatTile
          label="7 хоногт идэвхтэй"
          value={String(users.active7)}
          hint={`${share(users.active7, users.total)} нь`}
        />
        <StatTile
          label="30 хоногт идэвхтэй"
          value={String(users.active30)}
          hint={`${share(users.active30, users.total)} нь`}
        />
        <StatTile
          label="Эргэж ирэхээ больсон"
          value={String(users.lost)}
          hint="30+ хоног ороогүй"
        />
        <StatTile
          label="Нэг ороод л больсон"
          value={String(users.neverReturned)}
          hint="Бүртгүүлсэн өдрөөс хойш ороогүй"
        />
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <ChartCard
          title="Сүүлд хэзээ орсон"
          subtitle="Бүх хэрэглэгч, сүүлд орсон хугацаагаар"
          table={{ heading: 'Хугацаа', points: lastActivity }}
        >
          <SegmentedBar parts={users.activity} label="Хэрэглэгчид сүүлд орсон хугацаагаар" />
        </ChartCard>
        <ChartCard
          title="Шинэ бүртгэл"
          subtitle="Өдөр бүр"
          figure={`+${users.newInRange}`}
          table={{ heading: 'Өдөр', points: users.signups }}
        >
          <ColumnChart points={users.signups} label="Өдөр бүрийн шинэ бүртгэл" />
        </ChartCard>
        <ChartCard
          title="Нийт хэрэглэгчийн өсөлт"
          subtitle="Өдрийн эцэст"
          figure={String(users.total)}
          table={{ heading: 'Өдөр', points: users.growth }}
        >
          <LineChart points={users.growth} label="Нийт хэрэглэгчийн тоо өдрөөр" />
        </ChartCard>
        <ChartCard
          title="Өдөр бүр тоглосон хүн"
          subtitle="Тэр өдөр ядаж нэг түвшин давсан"
          table={{ heading: 'Өдөр', points: learning.learnersDaily }}
        >
          <ColumnChart points={learning.learnersDaily} label="Өдөр бүр симулятор тоглосон хүн" />
        </ChartCard>
      </div>
    </StatsSection>
  );
}
