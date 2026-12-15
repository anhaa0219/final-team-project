import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { AccessUnknown } from '@/components/AccessUnknown';
import { getAccess } from '@/lib/access';
import { hasFullAccess } from '@/lib/accessRules';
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
  const [access, passed, { chapter }] = await Promise.all([
    getAccess(),
    getPassedLessons(userId),
    searchParams,
  ]);
  if (access.kind === 'unknown') return <AccessUnknown />;
  return (
    <LevelMap
      chapters={buildChapters(passed, hasFullAccess(access))}
      initialChapter={parseChapter(chapter)}
    />
  );
}
