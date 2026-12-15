'use server';
import { auth } from '@clerk/nextjs/server';
import { z } from 'zod';
import { getAccess } from '@/lib/access';
import { hasFullAccess } from '@/lib/accessRules';
import { canOpenLevel, levelByNumber, nextLevel, QuestionId } from '@/lib/levels';
import { getPassedLessons, savePass } from '@/lib/progress';

const PassInput = z.object({
  levelNumber: z.number().int().positive(),
  timeMs: z
    .number()
    .int()
    .min(5_000)
    .max(30 * 60_000),
  questionId: QuestionId.nullish(), // the test question it was opened from: may be locked on the map
});

export type LevelPassResult = {
  saved: boolean;
  nextLevelId: string | null;
  /** The next level exists but needs a payment: show the /pay offer instead. */
  nextLocked: boolean;
  message: string;
};

const refuse = (message: string): LevelPassResult => ({
  saved: false,
  nextLevelId: null,
  nextLocked: false,
  message,
});

/** Records a passed chapter level for the signed-in user. The browser never sends a user id. */
export async function recordLevelPass(input: unknown): Promise<LevelPassResult> {
  const parsed = PassInput.safeParse(input);
  if (!parsed.success) return refuse('Буруу хүсэлт.');
  const level = levelByNumber(parsed.data.levelNumber);
  if (!level) return refuse('Буруу хүсэлт.');
  const { userId } = await auth();
  if (!userId) return refuse('Нэвтэрнэ үү.');

  const [access, passed] = await Promise.all([getAccess(), getPassedLessons(userId)]);
  if (access.kind === 'unknown' && level.position > 1) {
    return refuse('Шалгаж чадсангүй. Дахин оролдоно уу.');
  }
  const fullAccess = hasFullAccess(access);
  if (!canOpenLevel(level, passed, parsed.data.questionId ?? null, fullAccess)) {
    return refuse('Энэ түвшин түгжээтэй байна.');
  }
  const saved = await savePass(userId, level.number, parsed.data.timeMs);
  const next = nextLevel(level);
  return {
    saved,
    nextLevelId: fullAccess ? (next?.id ?? null) : null,
    nextLocked: next !== null && access.kind === 'free',
    message: saved ? 'Хадгалагдлаа.' : 'Хадгалж чадсангүй. Дахин оролдоно уу.',
  };
}
