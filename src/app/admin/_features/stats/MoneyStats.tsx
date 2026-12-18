import { formatMnt } from '@/lib/pricing';
import { ChartCard } from '../../_components/charts/ChartCard';
import { ColumnChart } from '../../_components/charts/ColumnChart';
import { SegmentedBar } from '../../_components/charts/SegmentedBar';
import { StatTile } from '../../_components/charts/StatTile';
import { StatsSection } from '../../_components/StatsSection';
import type { MoneyStats as Money } from '../../_lib/stats/moneyStats';
import type { Part } from '../../_lib/stats/parts';

const asPoints = (parts: Part[]) =>
  parts.map((part) => ({ key: part.label, label: part.label, value: part.value, tip: part.label }));

/** Who pays, who stopped paying, and the money. */
export function MoneyStats({ money, rangeDays }: { money: Money; rangeDays: number }) {
  return (
    <StatsSection id="stats-money" title="Төлбөр ба орлого" subtitle="Бэлгийн сар орлогод орохгүй">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <StatTile
          label="Идэвхтэй төлбөртэй"
          value={String(money.paidNow)}
          hint="Одоо эрхтэй, өөрөө төлсөн"
          accent
        />
        <StatTile
          label="Бэлгийн сартай"
          value={String(money.giftNow)}
          hint="Админ өгсөн, одоо эрхтэй"
        />
        <StatTile
          label="Төлөөд зогссон"
          value={String(money.stopped)}
          hint="Хугацаа дуусаад сунгаагүй"
        />
        <StatTile
          label="Төлсөн хувь"
          value={`${money.conversionPct}%`}
          hint="Ядаж нэг удаа төлсөн"
        />
        <StatTile
          label="Дахин төлсөн"
          value={`${money.repeatPct}%`}
          hint="Төлсөн хүмүүсийн 2+ удаа"
        />
        <StatTile
          label="Цэвэр орлого"
          value={formatMnt(money.netRevenueMnt)}
          hint={`Буцаалт ${formatMnt(money.refundedMnt)}`}
        />
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <ChartCard
          title="Хэрэглэгчийн төлөв"
          subtitle="Одоогийн байдлаар"
          table={{ heading: 'Төлөв', points: asPoints(money.statuses) }}
        >
          <SegmentedBar parts={money.statuses} label="Хэрэглэгчид төлбөрийн төлөвөөр" />
        </ChartCard>
        <ChartCard
          title="Төлбөрийн оролдлого"
          subtitle="Төлбөр эхлүүлсэн бүх удаа, үр дүнгээр"
          table={{ heading: 'Үр дүн', points: asPoints(money.attempts) }}
        >
          <SegmentedBar parts={money.attempts} label="Төлбөрийн оролдлого үр дүнгээр" />
        </ChartCard>
        <ChartCard
          title="Өдрийн орлого"
          subtitle={`Сүүлийн ${rangeDays} хоног, буцаалтаас өмнө`}
          figure={formatMnt(money.revenueInRangeMnt)}
          table={{ heading: 'Өдөр', points: money.revenueDaily, format: formatMnt }}
        >
          <ColumnChart points={money.revenueDaily} label="Өдөр бүрийн орлого" />
        </ChartCard>
        <ChartCard
          title="Сарын орлого"
          subtitle="Сүүлийн 12 сар хүртэл"
          table={{ heading: 'Сар', points: money.revenueMonthly, format: formatMnt }}
        >
          <ColumnChart points={money.revenueMonthly} label="Сар бүрийн орлого" />
        </ChartCard>
      </div>
    </StatsSection>
  );
}
