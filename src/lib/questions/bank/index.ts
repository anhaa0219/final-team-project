import { z } from 'zod';
import { BankItemSchema, type BankItem } from '@/lib/questions/bank/sceneSchema';
import type { Question, SignBoard } from '@/lib/questions/types';
import t01 from './topic01.json';
import t02 from './topic02.json';
import t03 from './topic03.json';
import t04 from './topic04.json';
import t05 from './topic05.json';
import t06 from './topic06.json';
import t07 from './topic07.json';
import t08 from './topic08.json';
import t09 from './topic09.json';
import t10 from './topic10.json';
import t11 from './topic11.json';
import t12 from './topic12.json';
import t13 from './topic13.json';
import t14 from './topic14.json';
import t15 from './topic15.json';
import t16 from './topic16.json';
import t17 from './topic17.json';
import t18 from './topic18.json';
import t19 from './topic19.json';
import t20 from './topic20.json';
import t21 from './topic21.json';
import t22 from './topic22.json';
import t23 from './topic23.json';
import t24 from './topic24.json';

// Сэдэв бүрийн JSON файл = цахим шалгалтын тухайн сэдвийн асуултууд (үг хэллэгийг өөрчилж бичсэн)
const FILES: unknown[] = [
  t01,
  t02,
  t03,
  t04,
  t05,
  t06,
  t07,
  t08,
  t09,
  t10,
  t11,
  t12,
  t13,
  t14,
  t15,
  t16,
  t17,
  t18,
  t19,
  t20,
  t21,
  t22,
  t23,
  t24,
];

type GalleryItem = NonNullable<BankItem['gallery']>[number];

function toBoard(item: GalleryItem): SignBoard {
  return Array.isArray(item) ? { type: item[0], below: item[1] } : { type: item };
}

/** One question of a JSON file as the test shows it. */
export function toQuestion(item: BankItem, topic: number): Question {
  const base = {
    id: `q${item.id}`,
    question: item.q,
    options: item.o,
    answer: item.a,
    explanation: item.e,
    tip: item.tip,
    rule: item.r,
    topic,
  };
  if (item.scene) return { ...base, ...item.scene };
  if (item.gallery) return { ...base, gallery: item.gallery.map(toBoard) };
  return base;
}

// Файл бүрийг zod-оор шалгана: алдаатай мөр гарвал build дээр шууд мэдэгдэнэ
export const BANK: Question[] = FILES.flatMap((file, index) =>
  z
    .array(BankItemSchema)
    .parse(file)
    .map((item) => toQuestion(item, index + 1)),
);
