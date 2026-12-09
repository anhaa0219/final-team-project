import { UserButton } from '@clerk/nextjs';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CtaLink } from '@/components/game/CtaLink';
import { GameFrame } from '@/components/game/GameFrame';
import { GameNav } from '@/components/game/GameNav';
import { QuestionCard } from '@/app/tests/[topic]/_components/QuestionCard';
import { TOPICS, questionsForTopic } from '@/app/tests/_lib/topics';
import { hasScene } from '@/app/tests/_lib/types';

type QuestionListProps = { params: Promise<{ topic: string }> };

// Сэдвийн бүх асуулт: аль нэгийг нь сонгоход тест тэр асуултаас эхэлнэ
export async function QuestionList({ params }: QuestionListProps) {
  const { topic: topicParam } = await params;
  const topic = TOPICS.find((item) => String(item.id) === topicParam);
  if (!topic) notFound();
  const questions = questionsForTopic(topic.id);
  const sceneCount = questions.filter(hasScene).length;
  const playHref = (number: number) => `/tests/play?topic=${topic.id}&q=${number}`;

  return (
    <GameFrame>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,196,0,0.12),transparent_60%)]" />
      <div className="relative h-full overflow-y-auto">
        <GameNav active="tests" right={<UserButton />} />
        <div className="space-y-8 px-6 pb-12 md:px-16">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div className="min-w-0 space-y-2">
              <Link
                href="/tests"
                className="text-sm font-semibold text-white/70 transition hover:text-brand"
              >
                ← Сэдвүүд
              </Link>
              <p className="text-xs uppercase tracking-[0.3em] text-brand">
                {topic.id}-р сэдэв · {questions.length} асуулт
                {sceneCount > 0 && ` · ${sceneCount} нь 3D`}
              </p>
              <h1 className="font-display text-3xl font-black md:text-5xl">{topic.title}</h1>
            </div>
            <CtaLink href={playHref(1)} label="Эхнээс нь эхлэх" />
          </div>
          <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {questions.map((question, index) => (
              <QuestionCard
                key={question.id}
                number={index + 1}
                text={question.question}
                isScene={hasScene(question)}
                href={playHref(index + 1)}
              />
            ))}
          </ol>
        </div>
      </div>
    </GameFrame>
  );
}
