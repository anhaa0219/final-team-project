import { UserButton } from '@clerk/nextjs';
import { GameFrame } from '@/components/game/GameFrame';
import { GameNav } from '@/components/game/GameNav';
import { PictureTest } from '@/app/tests/play/_features/PictureTest';
import { startIndex } from '@/app/tests/play/_lib/startIndex';
import { questionSimLinks } from '@/lib/questionLinks';
import { resolveTopic } from '@/lib/questions/topics';

type Param = string | string[] | undefined;
type TopicTestProps = { searchParams: Promise<{ topic?: Param; q?: Param }> };

// URL-ийн ?topic= сэдэв, ?q= асуултын дугаарыг уншиж, тэр асуултаас тест эхлүүлнэ
export async function TopicTest({ searchParams }: TopicTestProps) {
  const params = await searchParams;
  const { title, questions, topicId } = resolveTopic(params.topic);
  const start = startIndex(params.q, questions.length);
  const back = topicId
    ? { href: `/tests/${topicId}`, label: '← Асуултууд' }
    : { href: '/tests', label: '← Сэдвүүд' };
  return (
    <GameFrame>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,196,0,0.12),transparent_60%)]" />
      <div className="relative flex h-full flex-col">
        <GameNav active="tests" right={<UserButton />} />
        <PictureTest
          key={`${title}-${start}`}
          title={title}
          questions={questions}
          startIndex={start}
          back={back}
          simHref={topicId ? `/simulation?chapter=${topicId}` : null}
          simLinks={questionSimLinks(questions)}
        />
      </div>
    </GameFrame>
  );
}
