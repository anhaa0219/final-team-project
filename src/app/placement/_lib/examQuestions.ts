import 'server-only';
import { QUESTIONS } from '@/lib/questions/questions';
import type { Question } from '@/lib/questions/types';

const BY_ID = new Map(QUESTIONS.map((question) => [question.id, question]));

/** The saved questions in their saved order (an id no longer in the bank is skipped). */
export function questionsByIds(ids: string[]): Question[] {
  return ids.flatMap((id) => BY_ID.get(id) ?? []);
}

/** What the browser gets: no correct answer, explanation, tip or rule, so it can't be peeked at. */
export function examQuestions(ids: string[]): Question[] {
  return questionsByIds(ids).map((question) => ({
    ...question,
    answer: -1,
    explanation: '',
    tip: undefined,
    rule: undefined,
  }));
}
