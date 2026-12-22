// Pure rules for the 800-question progress. The server side is src/lib/questionProgress.ts.
import { z } from 'zod';
import { QUESTIONS } from '@/lib/questions/questions';
import type { Question } from '@/lib/questions/types';

const BY_ID = new Map(QUESTIONS.map((question) => [question.id, question]));

/** What the browser sends after a right answer; the server grades it again. */
export const SolvedInput = z.object({
  questionId: z.string().min(1).max(40),
  picked: z.number().int().min(0).max(9),
});

/** True only when the question exists and `picked` is its right option. */
export function isRightPick(questionId: string, picked: number): boolean {
  return BY_ID.get(questionId)?.answer === picked;
}

/** The topic a question belongs to; null for an unknown id. */
export function topicOf(questionId: string): number | null {
  return BY_ID.get(questionId)?.topic ?? null;
}

/** How many of these questions are solved (ids of removed questions are ignored). */
export function countSolved(questions: readonly Question[], solved: ReadonlySet<string>): number {
  return questions.filter((question) => solved.has(question.id)).length;
}
