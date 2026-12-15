import { auth } from '@clerk/nextjs/server';
import { notFound, redirect } from 'next/navigation';
import { GameFrame } from '@/components/game/GameFrame';
import { canOpenLevel, CHAPTERS, chapterLevels, levelById, parseQuestionId } from '@/lib/levels';
import { getPassedLessons } from '@/lib/progress';
import { coveredQuestions } from '@/lib/questionLinks';
import { DrivingSession } from '../_components/DrivingSession';
import { LevelSession } from '../_components/LevelSession';
import { BackToChapter } from '../_components/BackToChapter';

type LessonFeatureProps = {
  params: Promise<{ lesson: string }>;
  searchParams: Promise<{ q?: string | string[] }>;
};

/** Finds the level, checks the user may open it (unlocked or via its test question), then drives. */
export async function LessonFeature({ params, searchParams }: LessonFeatureProps) {
  const level = levelById((await params).lesson);
  if (!level) notFound();
  const { userId } = await auth();
  if (!userId) redirect('/');
  const passed = await getPassedLessons(userId);
  const questionId = parseQuestionId((await searchParams).q);
  if (!canOpenLevel(level, passed, questionId)) redirect(`/simulation?chapter=${level.chapter}`);
  return (
    <GameFrame>
      {!level.sim ? (
        <DrivingSession lessonNumber={level.number} />
      ) : (
        <LevelSession
          sim={level.sim}
          levelNumber={level.number}
          chapterTitle={CHAPTERS[level.chapter]?.title ?? ''}
          levelsInChapter={chapterLevels(level.chapter).length}
          questionId={questionId}
          questions={coveredQuestions(level.sim)}
        />
      )}
      <BackToChapter chapter={level.chapter} />
    </GameFrame>
  );
}
