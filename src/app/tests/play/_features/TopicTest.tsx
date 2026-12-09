import { UserButton } from '@clerk/nextjs';
import { GameFrame } from '@/components/game/GameFrame';
import { GameNav } from '@/components/game/GameNav';
import { PictureTest } from '@/app/tests/play/_features/PictureTest';
import { resolveTopic } from '@/app/tests/_lib/topics';

type TopicTestProps = { searchParams: Promise<{ topic?: string | string[] }> };

// URL-ийн ?topic= сэдвийг уншиж, тухайн сэдвийн асуултуудаар тест эхлүүлнэ
export async function TopicTest({ searchParams }: TopicTestProps) {
  const { title, questions } = resolveTopic((await searchParams).topic);
  return (
    <GameFrame>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,196,0,0.12),transparent_60%)]" />
      <div className="relative flex h-full flex-col">
        <GameNav active="tests" right={<UserButton />} />
        <PictureTest key={title} title={title} questions={questions} />
      </div>
    </GameFrame>
  );
}
