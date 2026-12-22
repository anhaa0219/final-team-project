'use server';
import { auth } from '@clerk/nextjs/server';
import { getAccess } from '@/lib/access';
import { hasFullAccess } from '@/lib/accessRules';
import { saveSolvedQuestion } from '@/lib/questionProgress';
import { SolvedInput, isRightPick, topicOf } from '@/lib/questions/progressRules';
import { isFreeTopic } from '@/lib/questions/topics';

/**
 * Called after a right answer in the 800-question practice. The server grades the pick again and
 * only saves questions the user may open (a free user: the free topic). Never throws.
 */
export async function saveSolved(input: unknown): Promise<{ saved: boolean }> {
  const parsed = SolvedInput.safeParse(input);
  if (!parsed.success) return { saved: false };
  const { questionId, picked } = parsed.data;
  if (!isRightPick(questionId, picked)) return { saved: false };
  try {
    const { userId } = await auth();
    if (!userId) return { saved: false };
    const access = await getAccess();
    const mayOpen =
      hasFullAccess(access) || (access.kind === 'free' && isFreeTopic(topicOf(questionId)));
    if (!mayOpen) return { saved: false };
    return { saved: await saveSolvedQuestion(userId, questionId) };
  } catch (error) {
    console.error('saveSolved failed', error);
    return { saved: false };
  }
}
