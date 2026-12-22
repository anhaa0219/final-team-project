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
import { hasFullAccess } from '@/lib/accessRules';
import { levelForQuestion } from '@/lib/levels';
import { questionSimLinks } from '@/lib/questionLinks';
import {
  DIRECTION_QUESTIONS,
  DIRECTIONS_TITLE,
  DIRECTIONS_TOPIC,
} from '@/lib/questions/directions';
import { isFreeTopic, resolveTopic } from '@/lib/questions/topics';

type Param = string | string[] | undefined;
type TopicTestProps = { searchParams: Promise<{ topic?: Param; q?: Param }> };

// URL-ийн ?topic= сэдэв (random — санамсаргүй 20, directions — «Хаашаа явах вэ?»), ?q= асуултын дугаараас тест эхлүүлнэ
async function loadTest(topic: Param, q: Param) {
  if (isRandomTopic(topic)) {
    const questions = await randomQuestions();
    return { title: RANDOM_TEST_TITLE, questions, topicId: null, start: 0, isRandom: true };
  }
  const { title, questions, topicId } =
    topic === DIRECTIONS_TOPIC
      ? { title: DIRECTIONS_TITLE, questions: DIRECTION_QUESTIONS, topicId: null }
      : resolveTopic(topic);
  return { title, questions, topicId, start: startIndex(q, questions.length), isRandom: false };
}

// Төлөөгүй хүнд үнэгүй нээлттэй (бүлгийн эхний) түвшин рүү л холбоно: цоожтой түвшин /pay руу шиднэ
function freeLevelForQuestion(bankId: string) {
  const level = levelForQuestion(bankId);
  return level?.position === 1 ? level : null;
}

// Асуултууд браузерт очихоос өмнө эрхийг шалгана: үнэгүй сэдвээс бусдад төлөөгүй бол /pay
export async function TopicTest({ searchParams }: TopicTestProps) {
  const [params, access] = await Promise.all([searchParams, getAccess()]);
  const { title, questions, topicId, start, isRandom } = await loadTest(params.topic, params.q);
  if (!isFreeTopic(topicId)) {
    if (access.kind === 'unknown') return <AccessUnknown />;
    if (access.kind === 'free') redirect('/pay');
  }
  const findLevel = hasFullAccess(access) ? levelForQuestion : freeLevelForQuestion;
  const back = topicId
    ? { href: `/tests/${topicId}`, label: '← Асуултууд' }
    : { href: '/tests', label: '← Сэдвүүд' };
  // Санамсаргүй тестэд асуулт бүр шинэ тул түлхүүрт id-ууд орно: «Шинэ тест» төлөвийг цэвэрлэнэ
  const testKey = isRandom ? questions.map((question) => question.id).join() : `${title}-${start}`;
  return (
    <GameFrame>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,196,0,0.12),transparent_60%)]" />
      <div className="relative flex h-full flex-col">
        {/* Утас хэвтээ: дээд мөрийг нууж тестэд зай гаргана (буцах холбоос доод мөрөнд бий) */}
        <div className="tiny:hidden">
          <GameNav active="tests" right={<NavActions />} />
        </div>
        <PictureTest
          key={testKey}
          title={title}
          questions={questions}
          startIndex={start}
          back={back}
          simHref={topicId ? `/simulation?chapter=${topicId}` : null}
          simLinks={questionSimLinks(questions, findLevel)}
          isRandom={isRandom}
        />
      </div>
    </GameFrame>
  );
}
