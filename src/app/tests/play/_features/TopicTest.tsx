import { redirect } from 'next/navigation';
import { AccessUnknown } from '@/components/AccessUnknown';
import { GameFrame } from '@/components/game/GameFrame';
import { GameNav } from '@/components/game/GameNav';
import { NavActions } from '@/components/game/NavActions';
import { PictureTest } from '@/app/tests/play/_features/PictureTest';
import {
  RANDOM_TEST_TITLE,
  isRandomTopic,
  randomQuestions,
} from '@/app/tests/play/_lib/randomTest';
import { startIndex } from '@/app/tests/play/_lib/startIndex';
import { getAccess } from '@/lib/access';
import { questionSimLinks } from '@/lib/questionLinks';
import { resolveTopic } from '@/lib/questions/topics';

type Param = string | string[] | undefined;
type TopicTestProps = { searchParams: Promise<{ topic?: Param; q?: Param }> };

// URL-ийн ?topic= сэдэв (эсвэл random — санамсаргүй 20), ?q= асуултын дугаараас тест эхлүүлнэ
async function loadTest(topic: Param, q: Param) {
  if (isRandomTopic(topic)) {
    const questions = await randomQuestions();
    return { title: RANDOM_TEST_TITLE, questions, topicId: null, start: 0, isRandom: true };
  }
  const { title, questions, topicId } = resolveTopic(topic);
  return { title, questions, topicId, start: startIndex(q, questions.length), isRandom: false };
}

// Асуултууд браузерт очихоос өмнө эрхийг шалгана: үнэгүй бол /pay
export async function TopicTest({ searchParams }: TopicTestProps) {
  const access = await getAccess();
  if (access.kind === 'unknown') return <AccessUnknown />;
  if (access.kind === 'free') redirect('/pay');
  const params = await searchParams;
  const { title, questions, topicId, start, isRandom } = await loadTest(params.topic, params.q);
  const back = topicId
    ? { href: `/tests/${topicId}`, label: '← Асуултууд' }
    : { href: '/tests', label: '← Сэдвүүд' };
  // Санамсаргүй тестэд асуулт бүр шинэ тул түлхүүрт id-ууд орно: «Шинэ тест» төлөвийг цэвэрлэнэ
  const testKey = isRandom ? questions.map((question) => question.id).join() : `${title}-${start}`;
  return (
    <GameFrame>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,196,0,0.12),transparent_60%)]" />
      <div className="relative flex h-full flex-col">
        <GameNav active="tests" right={<NavActions />} />
        <PictureTest
          key={testKey}
          title={title}
          questions={questions}
          startIndex={start}
          back={back}
          simHref={topicId ? `/simulation?chapter=${topicId}` : null}
          simLinks={questionSimLinks(questions)}
          isRandom={isRandom}
        />
      </div>
    </GameFrame>
  );
}
