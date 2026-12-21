import { ActiveHero } from '../_components/ActiveHero';
import { ChartCard } from '../_components/charts/ChartCard';
import { ColumnChart } from '../_components/charts/ColumnChart';
import { DonutChart } from '../_components/charts/DonutChart';
import { StatTile } from '../_components/charts/StatTile';
import { FilterTabs } from '../_components/FilterTabs';
import { LevelConversion } from '../_components/LevelConversion';
import { PlacementTable } from '../_components/PlacementTable';
import { StatsSection } from '../_components/StatsSection';
import { parseLevelFilter } from '../_lib/filters';
import type { AdminData } from '../_lib/loadAdminData';
import { buildStats } from '../_lib/stats/buildStats';
import { placementStats } from '../_lib/stats/placementStats';

type PlacementSectionProps = { data: AdminData; level: string | string[] | undefined };

const share = (part: number, whole: number) =>
  whole === 0 ? '0%' : `${Math.round((part / whole) * 100)}%`;

/** The "Түвшин тест" view: active users first, then who scored what level and who paid after. */
export function PlacementSection({ data, level }: PlacementSectionProps) {
  const filter = parseLevelFilter(level);
  const { users } = buildStats({ ...data, rangeDays: 30 });
  const stats = placementStats(data.rows, data.placements, data.payments);
  const shown =
    filter === 'all' ? stats.people : stats.people.filter((person) => person.level === filter);
  const tabs = [
    { key: 'all', label: 'Бүгд', href: '/admin?view=placement', count: stats.people.length },
    ...stats.levels.map((part) => ({
      key: part.key,
      label: part.label,
      href: `/admin?view=placement&level=${part.key}`,
      count: part.value,
    })),
  ];
  return (
    <div className="space-y-10">
      <ActiveHero
        total={users.total}
        activeToday={users.activeToday}
        active7={users.active7}
        active30={users.active30}
      />
      <StatsSection
        id="stats-placement"
        title="Түвшин тогтоох тест"
        subtitle="Төлбөргүй хэрэглэгч нэг удаа өгнө · тэнцэх: 18+"
      >
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
          <StatTile
            label="Тест өгсөн"
            value={String(stats.finished)}
            hint={`Нийт хэрэглэгчийн ${share(stats.finished, users.total)}`}
            accent
          />
          <StatTile label="Дуусгаагүй" value={String(stats.unfinished)} hint="Эхлүүлээд гарсан" />
          <StatTile
            label="Дундаж оноо"
            value={stats.average === null ? '—' : `${stats.average.toFixed(1)}/20`}
          />
          <StatTile
            label="Тэнцсэн"
            value={share(stats.passed, stats.finished)}
            hint={`${stats.passed} хүн 18+ авсан`}
          />
          <StatTile
            label="Тестийн дараа төлсөн"
            value={share(stats.paidAfter, stats.finished)}
            hint={`${stats.paidAfter} / ${stats.finished} хүн`}
          />
        </div>
        <div className="grid gap-3 lg:grid-cols-2">
          <ChartCard
            title="Түвшнээр"
            subtitle="Хүн бүр нэг түвшинд"
            table={{
              heading: 'Түвшин',
              points: stats.levels.map((part) => ({ ...part, tip: part.label })),
            }}
          >
            <DonutChart parts={stats.levels} label="Түвшин тогтоох тест, түвшнээр" unit="хүн" />
          </ChartCard>
          <ChartCard
            title="Тестийн дараа төлсөн"
            subtitle="Түвшин бүрээс хэд нь сарын багц авсан (бэлэг ороогүй)"
          >
            <LevelConversion rows={stats.conversion} />
          </ChartCard>
        </div>
        <ChartCard
          title="Онооны тархалт"
          subtitle="0–20 оноо тус бүрийг хэдэн хүн авсан · өнгө = түвшин"
          figure={stats.average === null ? undefined : `дундаж ${stats.average.toFixed(1)}`}
          table={{ heading: 'Оноо', points: stats.spread }}
        >
          <ColumnChart
            points={stats.spread}
            colors={stats.spreadColors}
            label="Онооны тархалт"
            height={180}
          />
        </ChartCard>
      </StatsSection>
      <section aria-labelledby="placement-people" className="space-y-4">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="placement-people" className="text-base font-semibold text-white">
            Хэн ямар оноо авсан
          </h2>
          <FilterTabs tabs={tabs} active={filter} label="Түвшин" />
        </header>
        <PlacementTable people={shown} />
      </section>
    </div>
  );
}
