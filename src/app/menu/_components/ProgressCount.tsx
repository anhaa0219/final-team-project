import { auth } from '@clerk/nextjs/server';
import { passedCount, TOTAL_LEVELS } from '@/lib/levels';
import { getPassedLessons } from '@/lib/progress';

/** "7 / 20 түвшин" — read per request, so it sits behind a Suspense boundary. */
export async function ProgressCount() {
  const { userId } = await auth();
  if (!userId) return null;
  const passed = await getPassedLessons(userId);
  const done = passedCount(passed);
  const percent = Math.round((done / TOTAL_LEVELS) * 100);
  return (
    <div className="space-y-2">
      <p className="text-sm text-white/60">
        {done} / {TOTAL_LEVELS} түвшин · {percent}%
      </p>
      <div className="h-1 w-full max-w-64 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full bg-gradient-to-r from-brand to-brand-hot"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
