'use server';
import { auth } from '@clerk/nextjs/server';
import { and, eq, isNull } from 'drizzle-orm';
import { db } from '@/db';
import { placementTests } from '@/db/schema';
import { getAccess } from '@/lib/access';
import { readPlacement } from '@/lib/placement';
import {
  PLACEMENT_SIZE,
  PlacementAnswers,
  PlacementForm,
  countCorrect,
} from '@/lib/placementRules';
import { QUESTIONS } from '@/lib/questions/questions';
import { pickRandom } from '@/lib/test/pickRandom';
import { questionsByIds } from './examQuestions';

export type StartResult = { started: boolean; message: string };
export type FinishResult = { saved: true; correct: number } | { saved: false; message: string };

const TRY_AGAIN = 'Хадгалж чадсангүй. Дахин оролдоно уу.';

/** Saves the name, phone, age and place, picks the 20 questions once. A second call keeps the first pick. */
export async function startPlacement(input: unknown): Promise<StartResult> {
  const parsed = PlacementForm.safeParse(input);
  if (!parsed.success) {
    return {
      started: false,
      message: 'Нэр, 8 оронтой утасны дугаар, нас (14–90), дүүрэг эсвэл сум, аймгаа оруулна уу.',
    };
  }
  const { userId } = await auth();
  if (!userId) return { started: false, message: 'Тест өгөхийн тулд нэвтэрнэ үү.' };
  if ((await getAccess()).kind !== 'free') return { started: false, message: TRY_AGAIN };
  if (!db) return { started: false, message: TRY_AGAIN };

  try {
    const questionIds = pickRandom(QUESTIONS, PLACEMENT_SIZE).map((question) => question.id);
    await db
      .insert(placementTests)
      .values({ userId, ...parsed.data, questionIds })
      .onConflictDoNothing();
    return { started: true, message: '' };
  } catch (error) {
    console.error('startPlacement failed', error);
    return { started: false, message: TRY_AGAIN };
  }
}

/** Grades the picks on the server and saves the score once; a repeat call returns the saved one. */
export async function finishPlacement(input: unknown): Promise<FinishResult> {
  const parsed = PlacementAnswers.safeParse(input);
  if (!parsed.success) return { saved: false, message: TRY_AGAIN };
  const { userId } = await auth();
  if (!userId || !db) return { saved: false, message: TRY_AGAIN };
  const row = await readPlacement(userId);
  if (!row) return { saved: false, message: TRY_AGAIN };
  if (row.correct !== null) return { saved: true, correct: row.correct };

  const correct = countCorrect(questionsByIds(row.questionIds), parsed.data.answers);
  try {
    await db
      .update(placementTests)
      .set({ correct, finishedAt: new Date() })
      .where(and(eq(placementTests.userId, userId), isNull(placementTests.correct)));
    return { saved: true, correct };
  } catch (error) {
    console.error('finishPlacement failed', error);
    return { saved: false, message: TRY_AGAIN };
  }
}
