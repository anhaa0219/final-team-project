import { CtaLink } from '@/components/game/CtaLink';
import { TopicRow } from '@/app/tests/_components/TopicRow';
import { PaywallBanner } from '@/app/tests/_components/PaywallBanner';
import { getAccess } from '@/lib/access';
import { QUESTIONS } from '@/lib/questions/questions';
import { TOPICS, questionsForTopic } from '@/lib/questions/topics';

// Сэдвүүд + «бүгдээр» товч. Үнэгүй хэрэглэгчид зурвас харагдаж, бүх холбоос /pay руу очно
export async function TopicGrid() {
  const access = await getAccess();
  const isLocked = access.kind === 'free';
  return (
    <>
      {isLocked && <PaywallBanner />}
      <div className="flex flex-wrap gap-3">
        <CtaLink
          href={isLocked ? '/pay' : '/tests/play?topic=random'}
          label="Санамсаргүй 20 тест"
        />
        <CtaLink
          href={isLocked ? '/pay' : '/tests/play'}
          label={`Бүх сэдвээр тест өгөх (${QUESTIONS.length})`}
          variant="outline"
        />
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {TOPICS.map((topic) => (
          <TopicRow
            key={topic.id}
            number={topic.id}
            title={topic.title}
            count={questionsForTopic(topic.id).length}
            href={`/tests/${topic.id}`}
            isLocked={isLocked}
          />
        ))}
      </ul>
    </>
  );
}
