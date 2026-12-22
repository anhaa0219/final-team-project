import { z } from 'zod';
import { toQuestion } from '@/lib/questions/bank';
import { BankItemSchema } from '@/lib/questions/bank/sceneSchema';
import type { Question } from '@/lib/questions/types';
import items from './directions.json';

/** `/tests/play?topic=directions`: the questions whose answer is a way to go. */
export const DIRECTIONS_TOPIC = 'directions';
export const DIRECTIONS_TITLE = 'Хаашаа явах вэ?';

const NO_TOPIC = 0; // шалгалтын 24 сэдэвт хамаарахгүй, 800 асуултад тоологдохгүй

/** Every option names the arrows (А, Б, В) drawn in the picture; the right one is driven after it. */
export const DIRECTION_QUESTIONS: Question[] = z
  .array(BankItemSchema)
  .parse(items)
  .map((item) => toQuestion(item, NO_TOPIC));
