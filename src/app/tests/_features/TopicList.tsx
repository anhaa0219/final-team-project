import { UserButton } from '@clerk/nextjs';
import { BackLink } from '@/components/game/BackLink';
import { CtaLink } from '@/components/game/CtaLink';
import { GameFrame } from '@/components/game/GameFrame';
import { GameNav } from '@/components/game/GameNav';
import { GRADIENT_TEXT } from '@/lib/ui';
import { TopicRow } from '@/app/tests/_components/TopicRow';
import { QUESTIONS } from '@/lib/questions/questions';
import { TOPICS, questionsForTopic } from '@/lib/questions/topics';

// «Ерөнхий тестийн сэдэв» жагсаалт — сэдэв дээр дарж шууд тестэд орно
export function TopicList() {
  return (
    <GameFrame>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,196,0,0.12),transparent_60%)]" />
      <div className="relative h-full overflow-y-auto">
        <GameNav active="tests" right={<UserButton />} />
        <div className="space-y-8 px-6 pb-12 md:px-16">
          <BackLink href="/menu" />
          <div className="flex flex-wrap items-end justify-between gap-5">
            <h1 className="font-display text-5xl font-black md:text-6xl">
              Сэдвээ <span className={GRADIENT_TEXT}>сонго</span>
            </h1>
            <div className="flex flex-wrap gap-3">
              <CtaLink href="/tests/play?topic=random" label="Санамсаргүй 20 тест" />
              <CtaLink
                href="/tests/play"
                label={`Бүх сэдвээр тест өгөх (${QUESTIONS.length})`}
                variant="outline"
              />
            </div>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {TOPICS.map((topic) => (
              <TopicRow
                key={topic.id}
                number={topic.id}
                title={topic.title}
                count={questionsForTopic(topic.id).length}
                href={`/tests/${topic.id}`}
              />
            ))}
          </ul>
        </div>
      </div>
    </GameFrame>
  );
}
