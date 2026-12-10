import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { getPassedLessons } from '@/lib/progress';
import { LevelMap } from '../_components/LevelMap';
import { buildChapters, parseChapter } from '../_lib/mapData';

type Param = string | string[] | undefined;

/** The chapter list and the chosen chapter's levels (`?chapter=`), for the signed-in user. */
export async function LevelMapFeature({
  searchParams,
}: {
  searchParams: Promise<{ chapter?: Param }>;
}) {
  const { userId } = await auth();
  if (!userId) redirect('/');
  const passed = await getPassedLessons(userId);
  const { chapter } = await searchParams;
  return <LevelMap chapters={buildChapters(passed)} initialChapter={parseChapter(chapter)} />;
}
