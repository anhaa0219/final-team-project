'use server';
import { auth } from '@clerk/nextjs/server';
import { z } from 'zod';
import { isUnlocked, nextLesson, TOTAL_LESSONS } from '@/lib/lessons';
import { getPassedLessons, savePass } from '@/lib/progress';

const PassInput = z.object({
  lessonNumber: z.number().int().min(1).max(TOTAL_LESSONS),
  timeMs: z
    .number()
    .int()
    .min(5_000)
    .max(30 * 60_000),
});

export type PassResult = { saved: boolean; nextLesson: number | null; message: string };

/** Records a passed lesson for the signed-in user. The browser never sends a user id. */
export async function recordPass(input: unknown): Promise<PassResult> {
  const parsed = PassInput.safeParse(input);
  if (!parsed.success) return { saved: false, nextLesson: null, message: 'Буруу хүсэлт.' };
  const { userId } = await auth();
  if (!userId) return { saved: false, nextLesson: null, message: 'Нэвтэрнэ үү.' };

  const { lessonNumber, timeMs } = parsed.data;
  const passed = await getPassedLessons(userId);
  if (!isUnlocked(lessonNumber, passed)) {
    return { saved: false, nextLesson: null, message: 'Энэ хичээл түгжээтэй байна.' };
  }
  const saved = await savePass(userId, lessonNumber, timeMs);
  return {
    saved,
    nextLesson: nextLesson(lessonNumber),
    message: saved ? 'Хадгалагдлаа.' : 'Хадгалж чадсангүй. Дахин оролдоно уу.',
  };
}
