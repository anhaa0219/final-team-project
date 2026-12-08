import { auth } from '@clerk/nextjs/server';
import { notFound, redirect } from 'next/navigation';
import { GameFrame } from '@/components/game/GameFrame';
import { isUnlocked, isValidLesson } from '@/lib/lessons';
import { getPassedLessons } from '@/lib/progress';
import { DrivingSession } from '../_components/DrivingSession';

/** Checks the lesson exists and is unlocked for this user, then starts the 3D drive. */
export async function LessonFeature({ params }: { params: Promise<{ lesson: string }> }) {
  const lessonNumber = Number((await params).lesson);
  if (!isValidLesson(lessonNumber)) notFound();
  const { userId } = await auth();
  if (!userId) redirect('/');
  const passed = await getPassedLessons(userId);
  if (!isUnlocked(lessonNumber, passed)) redirect('/simulation');
  return (
    <GameFrame>
      <DrivingSession lessonNumber={lessonNumber} />
    </GameFrame>
  );
}
