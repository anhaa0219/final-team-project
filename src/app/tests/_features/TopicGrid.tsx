import { CtaLink } from '@/components/game/CtaLink';
import { DirectionsCard } from '@/app/tests/_components/DirectionsCard';
import { TopicRow } from '@/app/tests/_components/TopicRow';
import { PaywallBanner } from '@/app/tests/_components/PaywallBanner';
import { getAccess } from '@/lib/access';
import { QUESTIONS } from '@/lib/questions/questions';
import { FREE_TOPIC_ID, TOPICS, isFreeTopic, questionsForTopic } from '@/lib/questions/topics';

// Сэдвүүд + «бүгдээр» товч. Үнэгүй хэрэглэгчид эхний сэдэв (20 тест) нээлттэй, бусад нь /pay руу очно
export async function TopicGrid() {
  const access = await getAccess();
  const isLocked = access.kind === 'free';
  return (
    <>
      {isLocked && <PaywallBanner />}
      <div className="flex flex-wrap gap-3">
        {isLocked && (
          <CtaLink href={`/tests/play?topic=${FREE_TOPIC_ID}`} label="Үнэгүй 20 тест өгөх" />
        )}
        <CtaLink
          href={isLocked ? '/pay' : '/tests/play?topic=random'}
          label="Шалгалтын тест"
          variant={isLocked ? 'outline' : 'primary'}
        />
        <CtaLink
          href={isLocked ? '/pay' : '/tests/play'}
          label={`Бүх сэдвээр тест өгөх (${QUESTIONS.length})`}
          variant="outline"
        />
      </div>
      <DirectionsCard isLocked={isLocked} />
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {TOPICS.map((topic) => (
          <TopicRow
            key={topic.id}
            number={topic.id}
            title={topic.title}
            count={questionsForTopic(topic.id).length}
            href={`/tests/${topic.id}`}
            isLocked={isLocked && !isFreeTopic(topic.id)}
            isFree={isLocked && isFreeTopic(topic.id)}
          />
        ))}
      </ul>
    </>
  );
}
