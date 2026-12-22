// Pure rules for the one-time "Түвшин тогтоох тест". The server side is src/lib/placement.ts.
import { z } from 'zod';
import { isPlace } from '@/lib/places';

export const PLACEMENT_SIZE = 20;
/** 18–20 correct: passed. */
export const PASS_SCORE = 18;
/** 14–17 correct: close, not yet there. 0–13: keep practising. */
export const NEAR_SCORE = 14;

export type PlacementGrade = 'passed' | 'near' | 'low';

export function gradePlacement(correct: number): PlacementGrade {
  if (correct >= PASS_SCORE) return 'passed';
  if (correct >= NEAR_SCORE) return 'near';
  return 'low';
}

/** Correct picks; an unanswered question (null or missing) counts as wrong. */
export function countCorrect(questions: { answer: number }[], answers: (number | null)[]): number {
  return questions.filter((question, i) => answers[i] === question.answer).length;
}

// "9911 2233", "+976 99112233", "9911-2233" → "99112233"
const phoneDigits = (raw: string) => raw.replace(/\D/g, '').replace(/^976(?=\d{8}$)/, '');

export const MIN_AGE = 14;
export const MAX_AGE = 90;

/** Name, phone, age and where they live; the district must belong to the province. */
export const PlacementForm = z
  .object({
    name: z.string().trim().min(2).max(60),
    phone: z
      .string()
      .max(20)
      .transform(phoneDigits)
      .pipe(z.string().regex(/^\d{8}$/)),
    age: z.coerce.number().int().min(MIN_AGE).max(MAX_AGE),
    province: z.string().max(40),
    district: z.string().max(40),
  })
  .refine((form) => isPlace(form.province, form.district));

export const PlacementAnswers = z.object({
  answers: z.array(z.number().int().min(0).max(9).nullable()).max(PLACEMENT_SIZE),
});
