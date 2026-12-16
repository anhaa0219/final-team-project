import { auth } from '@clerk/nextjs/server';
import { notFound, redirect } from 'next/navigation';
import { AccessUnknown } from '@/components/AccessUnknown';
import { GameFrame } from '@/components/game/GameFrame';
import { getAccess } from '@/lib/access';
import { hasFullAccess } from '@/lib/accessRules';
import { CHAPTERS, chapterLevels, levelById, lockReason, parseQuestionId } from '@/lib/levels';
import { getPassedLessons } from '@/lib/progress';
import { coveredQuestions } from '@/lib/questionLinks';
import { DrivingSession } from '../_components/DrivingSession';
import { FreeDriveSession } from '../_components/free/FreeDriveSession';
import { LevelSession } from '../_components/LevelSession';
import { FREE_CITY } from '../_lib/free/city';

type LessonFeatureProps = {
  params: Promise<{ lesson: string }>;
  searchParams: Promise<{ q?: string | string[] }>;
};

/**
 * Finds the level, checks the user may open it (free level 1, or full access and unlocked / opened
 * from its test question), then drives. Paid levels send free users to /pay.
 */
export async function LessonFeature({ params, searchParams }: LessonFeatureProps) {
  const { lesson } = await params;
  const isFree = lesson === FREE_CITY.id; // /simulation/free: the city without a lesson
  const level = levelById(lesson);
  if (!level && !isFree) notFound();
  const { userId } = await auth();
  if (!userId) redirect('/');
  if (!level) {
    return (
      <GameFrame>
        <FreeDriveSession />
      </GameFrame>
    );
  }
  const [access, passed, query] = await Promise.all([
    getAccess(),
    getPassedLessons(userId),
    searchParams,
  ]);
  if (access.kind === 'unknown' && level.position > 1) return <AccessUnknown />;
  const questionId = parseQuestionId(query.q);
  const reason = lockReason(level, passed, questionId, hasFullAccess(access));
  if (reason === 'payment') redirect('/pay');
  if (reason === 'progress') redirect(`/simulation?chapter=${level.chapter}`);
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
    </GameFrame>
  );
}
