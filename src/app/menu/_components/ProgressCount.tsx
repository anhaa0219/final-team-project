import { auth } from '@clerk/nextjs/server';
import { TOTAL_LESSONS } from '@/lib/lessons';
import { getPassedLessons } from '@/lib/progress';

/** "37 / 800 хичээл" — read per request, so it sits behind a Suspense boundary. */
export async function ProgressCount() {
  const { userId } = await auth();
  if (!userId) return null;
  const passed = await getPassedLessons(userId);
  const percent = Math.round((passed.size / TOTAL_LESSONS) * 100);
  return (
    <div className="space-y-2">
      <p className="text-sm text-white/60">
        {passed.size} / {TOTAL_LESSONS} хичээл · {percent}%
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
