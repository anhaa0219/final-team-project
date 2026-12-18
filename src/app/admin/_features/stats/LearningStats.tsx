import { BarList } from '../../_components/charts/BarList';
import { ChartCard } from '../../_components/charts/ChartCard';
import { ColumnChart } from '../../_components/charts/ColumnChart';
import { StatTile } from '../../_components/charts/StatTile';
import { StatsSection } from '../../_components/StatsSection';
import type { LearningStats as Learning } from '../../_lib/stats/learningStats';

/** How far people get in the simulation, and where they stop. */
export function LearningStats({ learning, rangeDays }: { learning: Learning; rangeDays: number }) {
  const inRange = learning.passesDaily.reduce((sum, point) => sum + point.value, 0);
  return (
    <StatsSection
      id="stats-learning"
      title="Сургалтын ахиц"
      subtitle="Симуляторын түвшнийг анх давсан огноогоор"
    >
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatTile label="Нийт давсан түвшин" value={String(learning.totalPasses)} accent />
        <StatTile
          label={`Сүүлийн ${rangeDays} хоногт`}
          value={String(inRange)}
          hint="Шинээр давсан түвшин"
        />
        <StatTile
          label="Тоглосон хүн"
          value={String(learning.learners)}
          hint="Ядаж нэг түвшин давсан"
        />
        <StatTile
          label="Нэг хүнд дундаж"
          value={String(learning.avgPerLearner)}
          hint="Тоглосон хүмүүсийн дунд"
        />
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <ChartCard
          title="Өдөр бүр давсан түвшин"
          subtitle="Анх давсан түвшин"
          figure={String(inRange)}
          table={{ heading: 'Өдөр', points: learning.passesDaily }}
        >
          <ColumnChart points={learning.passesDaily} label="Өдөр бүр давсан түвшин" />
        </ChartCard>
        <ChartCard
          title="Хэдэн түвшин давсан бэ"
          subtitle="Хэрэглэгчдийг давсан түвшний тоогоор"
          table={{ heading: 'Түвшин', points: learning.depth }}
        >
          <BarList
            points={learning.depth.map((point) => ({ ...point, label: `${point.label} түвшин` }))}
            label="Хэрэглэгчид давсан түвшний тоогоор"
          />
        </ChartCard>
      </div>
      <ChartCard
        title="Бүлэг бүрт хүрсэн хүн"
        subtitle="Тухайн бүлгийн ядаж нэг түвшинг давсан хүн: хаана орхиж байгааг харуулна"
        table={{ heading: 'Бүлэг', points: learning.chapters }}
      >
        <BarList points={learning.chapters} label="Бүлэг бүрт хүрсэн хүн" />
      </ChartCard>
    </StatsSection>
  );
}
