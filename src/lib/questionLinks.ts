// Links between test questions and the simulation levels that teach them. Server-only callers:
// it reads the whole question bank.
import { levelForQuestion, type Level } from '@/lib/levels';
import { BANK } from '@/lib/questions/bank';
import type { Question } from '@/lib/questions/types';
import type { SimLevel } from '@/lib/simLevels/types';

/** A test question as a level shows it: bank id, text, right answer and why. */
export type CoveredQuestion = { id: string; text: string; answer: string; explanation: string };

const BANK_BY_ID = new Map(BANK.map((question) => [question.id, question]));
const BANK_ID = /^q(\d+\.\d+)$/;

/** The test questions a level teaches, in the level's order. */
export function coveredQuestions(sim: SimLevel): CoveredQuestion[] {
  return (sim.questions ?? []).flatMap((id) => {
    const question = BANK_BY_ID.get(`q${id}`);
    if (!question) return [];
    const answer = question.options[question.answer] ?? '';
    return [{ id, text: question.question, answer, explanation: question.explanation }];
  });
}

/** For each test question with a level: its `Question.id` → the level opened from that question. */
export function questionSimLinks(
  questions: Question[],
  findLevel: (bankId: string) => Level | null = levelForQuestion,
): Record<string, string> {
  const links: Record<string, string> = {};
  for (const question of questions) {
    const bankId = BANK_ID.exec(question.id)?.[1];
    const level = bankId ? findLevel(bankId) : null;
    if (bankId && level) links[question.id] = `/simulation/${level.id}?q=${bankId}`;
  }
  return links;
}
