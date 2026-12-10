import { auth } from '@clerk/nextjs/server';
import { notFound, redirect } from 'next/navigation';
import { GameFrame } from '@/components/game/GameFrame';
import { CHAPTERS, chapterLevels, isLevelUnlocked, levelById } from '@/lib/levels';
import { getPassedLessons } from '@/lib/progress';
import { DrivingSession } from '../_components/DrivingSession';
import { LevelSession } from '../_components/LevelSession';

/** Finds the level, checks it is unlocked for this user, then starts its 3D drive. */
export async function LessonFeature({ params }: { params: Promise<{ lesson: string }> }) {
  const level = levelById((await params).lesson);
  if (!level) notFound();
  const { userId } = await auth();
  if (!userId) redirect('/');
  const passed = await getPassedLessons(userId);
  if (!isLevelUnlocked(level, passed)) redirect(`/simulation?chapter=${level.chapter}`);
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
        />
      )}
    </GameFrame>
  );
}
