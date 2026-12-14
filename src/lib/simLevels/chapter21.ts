// Бүлэг 21 — Хүн ба ачаа тээвэрлэх: бүс, зорчигч буулгах, автобус, ачааны машинтай явах.
import { leader, REASON } from './common';
import { column, plus, withRows } from './tiles';
import type { SimLevel } from './types';

const BASE = { chapter: 21, limitKmh: 60 } as const;

export const CHAPTER_21: SimLevel[] = [
  {
    ...BASE,
    id: '21.1',
    position: 1,
    title: 'Бүсээ зүү',
    task: 'Хөдлөхөөсөө өмнө хамгаалах бүсээ (B) зүү. Зорчигчдод ч мөн бүс зүүлгэ.',
    law: {
      clause: null,
      text: 'Жолооч хамгаалах бүс зүүж, бүс зүүгээгүй зорчигч тээвэрлэхгүй байх үүрэгтэй.',
    },
    tiles: column([0, 1, 2, 3, 4]),
    player: { at: [0, 0], dir: 'n' },
    rules: ['belt'],
    flaw: 'noBelt',
    flawReason: 'Хамгаалах бүс зүүлгүй хөдөллөө.',
  },
  {
    ...BASE,
    id: '21.2',
    position: 2,
    title: 'Зорчигч буулгах газар',
    task: 'Бүсээ (B) зүүгээд яв. Зорчигчоо замын баруун захад, ногоон хайрцагт зогсож буулга.',
    law: {
      clause: null,
      text: 'Зорчигчийг зөвхөн тээврийн хэрэгсэл бүрэн зогссон үед, явган хүний зам эсвэл хөвөөний талаас буулгана.',
    },
    tiles: column([0, 1, 2, 3, 4, 5]),
    player: { at: [0, 0], dir: 'n' },
    goal: { atM: 130 },
    rules: ['belt'],
    flaw: 'noStop',
    flawReason: 'Заасан газар зогссонгүй.',
    questions: ['13.4', '13.7', '13.9', '21.2'],
  },
  {
    ...BASE,
    id: '21.3',
    position: 3,
    title: 'Автобуснаас буусан хүмүүс',
    task: 'Автобус буудалд зогсож, зорчигчид гарцаар гарч байна. Автобусны хажуугаар зогсолгүй бүү өнгөр — хүмүүст зам тавь.',
    law: {
      clause: null,
      text: 'Зорчигч буулгаж буй автобусны дэргэдүүр өнгөрөхдөө хурдаа бууруулж, зам руу гарч ирсэн зорчигчдод зам тавина.',
    },
    tiles: withRows(column([0, 1, 2, 3, 4, 5], { lanes: 2 }), [3], { crosswalk: true }),
    player: { at: [0, 0], dir: 'n', lane: 1 },
    traffic: [
      {
        id: 'bus',
        kind: 'bus',
        route: { at: [0, 1], dir: 'n', lane: 0 },
        speedKmh: 30,
        stopAtM: 88,
        hazard: true,
      },
    ],
    walkers: [
      { id: 'rider1', crosswalk: 0, fromSide: 'right', triggerM: 55 },
      { id: 'rider2', crosswalk: 0, fromSide: 'right', triggerM: 50 },
    ],
    rules: ['yieldPedestrian'],
    flaw: 'noYield',
    flawReason: REASON.yieldWalker,
    questions: ['15.8', '15.9'],
  },
  {
    ...BASE,
    id: '21.4',
    position: 4,
    title: 'Урт ачаатай машины араас',
    task: 'Урд ачааны машин урт ачаатай удаан явж байна. Ачаа унаж болзошгүй тул зайгаа ихээр барь.',
    law: {
      clause: null,
      text: 'Ачаа тээврийн хэрэгслийн хэмжээнээс 1 м-ээс илүү гарсан бол тэмдэг тавина. Ийм машины араас зайтай явна.',
    },
    tiles: column([0, 1, 2, 3, 4, 5, 6, 7, 8]),
    player: { at: [0, 0], dir: 'n' },
    traffic: [leader('truck', 25)],
    rules: ['followDistance'],
    flaw: 'tailgate',
    flawReason: REASON.distance,
  },
  {
    ...BASE,
    id: '21.5',
    position: 5,
    title: 'Хүүхэдтэй зорчих',
    task: 'Машинд хүүхэд сууж байна. Бүсээ (B) зүүж, гэрэлтэй уулзварт улаан гэрэлд тайван зогсоод ногоон гэрлээр яв.',
    law: {
      clause: null,
      text: '12 хүртэлх насны хүүхдийг тусгай суудал, хамгаалах хэрэгсэлтэй тээвэрлэнэ. Огцом тоормос, хурдлалтаас зайлсхийнэ.',
    },
    tiles: plus(2, { control: 'light' }),
    player: { at: [0, 0], dir: 'n' },
    light: { greenS: 12, offsetS: 16 },
    rules: ['belt', 'redLight'],
    flaw: 'noBelt',
    flawReason: 'Хамгаалах бүс зүүлгүй хөдөллөө.',
  },
];
