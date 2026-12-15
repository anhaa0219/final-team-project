import { connection } from 'next/server';
import { z } from 'zod';
import { pickRandom } from '@/app/tests/play/_lib/pickRandom';
import { QUESTIONS } from '@/lib/questions/questions';

export const RANDOM_TOPIC = 'random';
export const RANDOM_TEST_TITLE = 'Санамсаргүй 20 тест';
const RANDOM_TEST_SIZE = 20;

// URL-ийн ?topic=random эсэх
export function isRandomTopic(raw: unknown) {
  return z.literal(RANDOM_TOPIC).safeParse(raw).success;
}

// Хүсэлт бүрт серверээс шинэ 20 асуулт. connection() нь prefetch/prerender дээр санамсаргүй утга
// хадгалагдахаас сэргийлнэ (cacheComponents + partialPrefetching)
export async function randomQuestions() {
  await connection();
  return pickRandom(QUESTIONS, RANDOM_TEST_SIZE);
}
