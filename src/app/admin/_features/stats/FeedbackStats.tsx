import { ChartCard } from '../../_components/charts/ChartCard';
import { ColumnChart } from '../../_components/charts/ColumnChart';
import { StatsSection } from '../../_components/StatsSection';
import type { StatsData } from '../../_lib/stats/buildStats';

/** How much people write to us. */
export function FeedbackStats({
  feedback,
  rangeDays,
}: {
  feedback: StatsData['feedback'];
  rangeDays: number;
}) {
  return (
    <StatsSection
      id="stats-feedback"
      title="Санал хүсэлт"
      subtitle={`Нийт ${feedback.total} мессеж`}
    >
      <ChartCard
        title="Өдөр бүрийн мессеж"
        subtitle={`Сүүлийн ${rangeDays} хоног`}
        figure={String(feedback.inRange)}
        table={{ heading: 'Өдөр', points: feedback.daily }}
      >
        <ColumnChart points={feedback.daily} label="Өдөр бүрийн санал хүсэлт" height={120} />
      </ChartCard>
    </StatsSection>
  );
}
