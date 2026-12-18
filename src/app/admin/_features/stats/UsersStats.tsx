import { ChartCard } from '../../_components/charts/ChartCard';
import { ColumnChart } from '../../_components/charts/ColumnChart';
import { DonutChart } from '../../_components/charts/DonutChart';
import { LineChart } from '../../_components/charts/LineChart';
import { StatTile } from '../../_components/charts/StatTile';
import { StatsSection } from '../../_components/StatsSection';
import type { LearningStats } from '../../_lib/stats/learningStats';
import type { UserStats } from '../../_lib/stats/userStats';

type UsersStatsProps = { users: UserStats; learning: LearningStats; rangeDays: number };

const share = (part: number, whole: number) =>
  whole === 0 ? '0%' : `${Math.round((part / whole) * 100)}%`;

/** Who uses the site day by day, every user in one group, and sign-ups. */
export function UsersStats({ users, learning, rangeDays }: UsersStatsProps) {
  const groups = users.groups.map((part) => ({
    key: part.label,
    label: part.label,
    value: part.value,
    tip: part.label,
  }));
  const activeInRange = Math.max(0, ...users.dailyActive.map((point) => point.value));
  return (
    <StatsSection
      id="stats-users"
      title="Хэрэглэгч ба идэвх"
      subtitle="Идэвх = сайтад орсон, түвшин давсан, төлбөр эхлүүлсэн эсвэл санал бичсэн өдөр"
    >
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <StatTile
          label="Өнөөдөр идэвхтэй"
          value={String(users.activeToday)}
          hint={`Нийт ${users.total}-ийн ${share(users.activeToday, users.total)}`}
          accent
        />
        <StatTile
          label="7 хоногт идэвхтэй"
          value={String(users.active7)}
          hint={share(users.active7, users.total)}
        />
        <StatTile
          label="30 хоногт идэвхтэй"
          value={String(users.active30)}
          hint={share(users.active30, users.total)}
        />
        <StatTile label="Идэвхгүй болсон" value={String(users.lost)} hint="30 хоногт ороогүй" />
        <StatTile
          label="Нийт хэрэглэгч"
          value={String(users.total)}
          hint={`+${users.newInRange} сүүлийн ${rangeDays} хоногт`}
        />
      </div>
      <ChartCard
        title="Өдөр бүрийн идэвхтэй хэрэглэгч"
        subtitle="Тухайн өдөр сайтыг ашигласан давхардалгүй хүн"
        figure={`${activeInRange} оргил`}
        table={{ heading: 'Өдөр', points: users.dailyActive }}
      >
        <ColumnChart
          points={users.dailyActive}
          label="Өдөр бүрийн идэвхтэй хэрэглэгч"
          height={200}
        />
      </ChartCard>
      <div className="grid gap-3 lg:grid-cols-2">
        <ChartCard
          title="Бүх хэрэглэгч бүлгээр"
          subtitle="Хүн бүр нэг бүлэгт: эхлээд төлбөр, дараа нь хэр ойр ордог"
          table={{ heading: 'Бүлэг', points: groups }}
        >
          <DonutChart parts={users.groups} label="Бүх хэрэглэгч бүлгээр" unit="хэрэглэгч" />
        </ChartCard>
        <ChartCard
          title="Өдөр бүр тоглосон хүн"
          subtitle="Тэр өдөр ядаж нэг түвшин давсан"
          table={{ heading: 'Өдөр', points: learning.learnersDaily }}
        >
          <ColumnChart points={learning.learnersDaily} label="Өдөр бүр симулятор тоглосон хүн" />
        </ChartCard>
        <ChartCard
          title="Шинэ бүртгэл"
          subtitle="Өдөр бүр (Clerk шилжүүлэлтийн өдөр олон харагдана)"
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
      </div>
    </StatsSection>
  );
}
