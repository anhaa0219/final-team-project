import { auth } from '@clerk/nextjs/server';
import { notFound, redirect } from 'next/navigation';
import { AccessUnknown } from '@/components/AccessUnknown';
import { BackLink } from '@/components/game/BackLink';
import { CtaLink } from '@/components/game/CtaLink';
import { GameFrame } from '@/components/game/GameFrame';
import { GameNav } from '@/components/game/GameNav';
import { NavActions } from '@/components/game/NavActions';
import { QuestionCard } from '@/app/tests/[topic]/_components/QuestionCard';
import { getAccess } from '@/lib/access';
import { getSolvedQuestions } from '@/lib/questionProgress';
import { countSolved } from '@/lib/questions/progressRules';
import { TOPICS, isFreeTopic, questionsForTopic } from '@/lib/questions/topics';
import { hasScene } from '@/lib/questions/types';

type QuestionListProps = { params: Promise<{ topic: string }> };

// Сэдвийн бүх асуулт (үнэгүй сэдвээс бусад нь төлсөн эсвэл админд л), зөв хариулсан нь ✓.
// Аль нэгийг нь сонгоход тест тэр асуултаас эхэлнэ
export async function QuestionList({ params }: QuestionListProps) {
  const { topic: topicParam } = await params;
  const topic = TOPICS.find((item) => String(item.id) === topicParam);
  if (!topic) notFound();
  if (!isFreeTopic(topic.id)) {
    const access = await getAccess();
    if (access.kind === 'unknown') return <AccessUnknown />;
    if (access.kind === 'free') redirect('/pay');
  }
  const { userId } = await auth();
  const solved = userId ? await getSolvedQuestions(userId) : new Set<string>();
  const questions = questionsForTopic(topic.id);
  const sceneCount = questions.filter(hasScene).length;
  const playHref = (number: number) => `/tests/play?topic=${topic.id}&q=${number}`;

  return (
    <GameFrame>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,196,0,0.12),transparent_60%)]" />
      <div className="relative h-full overflow-y-auto">
        <GameNav active="tests" right={<NavActions />} />
        <div className="space-y-8 px-6 pb-12 md:px-16">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div className="min-w-0 space-y-2">
              <BackLink href="/tests" label="Сэдвүүд" />
              <p className="text-xs uppercase tracking-[0.3em] text-brand">
                {topic.id}-р сэдэв · {questions.length} асуулт
                {sceneCount > 0 && ` · ${sceneCount} нь 3D`}
                {userId && ` · ${countSolved(questions, solved)} / ${questions.length} зөв`}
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
                isSolved={solved.has(question.id)}
              />
            ))}
          </ol>
        </div>
      </div>
    </GameFrame>
  );
}
