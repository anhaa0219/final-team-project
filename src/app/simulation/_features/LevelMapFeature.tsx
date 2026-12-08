import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { getPassedLessons } from '@/lib/progress';
import { LevelMap } from '../_components/LevelMap';

export async function LevelMapFeature() {
  const { userId } = await auth();
  if (!userId) redirect('/');
  const passed = await getPassedLessons(userId);
  return <LevelMap passedLessons={[...passed]} />;
}
