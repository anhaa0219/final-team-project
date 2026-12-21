import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { AccessUnknown } from '@/components/AccessUnknown';
import { GameFrame } from '@/components/game/GameFrame';
import { GameLogo } from '@/components/game/GameLogo';
import { getAccess } from '@/lib/access';
import { readPlacement } from '@/lib/placement';
import { PlacementStart } from '../_components/PlacementStart';
import { examQuestions } from '../_lib/examQuestions';
import { PlacementExam } from './PlacementExam';

/**
 * Free users only, once: the name + phone form, then the same 20 questions until they finish.
 * Paid users, admins and anyone who already finished go to the menu.
 */
export async function PlacementFeature() {
  const access = await getAccess();
  if (access.kind === 'unknown') return <AccessUnknown />;
  if (access.kind !== 'free') redirect('/menu');
  const { userId } = await auth();
  if (!userId) redirect('/');
  const row = await readPlacement(userId);
  if (row === undefined) return <AccessUnknown />;
  if (row && row.correct !== null) redirect('/menu');

  return (
    <GameFrame>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,196,0,0.12),transparent_60%)]" />
      <div className="relative flex h-full flex-col">
        <header className="px-4 py-3 tiny:hidden sm:px-6 sm:py-5 md:px-10">
          <GameLogo />
        </header>
        {row ? (
          <PlacementExam key={row.questionIds.join()} questions={examQuestions(row.questionIds)} />
        ) : (
          <PlacementStart />
        )}
      </div>
    </GameFrame>
  );
}
