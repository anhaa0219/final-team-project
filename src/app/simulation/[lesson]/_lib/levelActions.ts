'use server';
import { auth } from '@clerk/nextjs/server';
import { z } from 'zod';
import { isLevelUnlocked, levelByNumber, nextLevel } from '@/lib/levels';
import { getPassedLessons, savePass } from '@/lib/progress';

const PassInput = z.object({
  levelNumber: z.number().int().positive(),
  timeMs: z
    .number()
    .int()
    .min(5_000)
    .max(30 * 60_000),
});

export type LevelPassResult = { saved: boolean; nextLevelId: string | null; message: string };

/** Records a passed chapter level for the signed-in user. The browser never sends a user id. */
export async function recordLevelPass(input: unknown): Promise<LevelPassResult> {
  const parsed = PassInput.safeParse(input);
  if (!parsed.success) return { saved: false, nextLevelId: null, message: 'Буруу хүсэлт.' };
  const level = levelByNumber(parsed.data.levelNumber);
  if (!level) return { saved: false, nextLevelId: null, message: 'Буруу хүсэлт.' };
  const { userId } = await auth();
  if (!userId) return { saved: false, nextLevelId: null, message: 'Нэвтэрнэ үү.' };

  const passed = await getPassedLessons(userId);
  if (!isLevelUnlocked(level, passed)) {
    return { saved: false, nextLevelId: null, message: 'Энэ түвшин түгжээтэй байна.' };
  }
  const saved = await savePass(userId, level.number, parsed.data.timeMs);
  return {
    saved,
    nextLevelId: nextLevel(level)?.id ?? null,
    message: saved ? 'Хадгалагдлаа.' : 'Хадгалж чадсангүй. Дахин оролдоно уу.',
  };
}
