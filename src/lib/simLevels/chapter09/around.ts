// Бүлэг 9 — саад тойрох: өөдөөс ирэгчид зам тавина; эсрэг талд саад бол та давуу.
import { REASON } from '../common';
import { column, signAt, withRows } from '../tiles';
import type { SimLevel } from '../types';

const BASE = { chapter: 9, limitKmh: 60 } as const;
const ROWS = [0, 1, 2, 3, 4, 5, 6];

export const AROUND: SimLevel[] = [
  {
    ...BASE,
    id: '9.18',
    position: 18,
    title: 'Саад тойрохдоо өөдөөс ирэгчид зам тавих',
    task: 'Таны эгнээнд замын ажил. Түүнийг тойрохын тулд эсрэг урсгалын эгнээ рүү гарч болно — үргэлжилсэн шугам байсан ч. Гэхдээ эхлээд өөдөөс ирж буй ачааны машиныг өнгөрөө.',
    law: {
      clause: null,
      text: 'Саадыг тойрохын тулд эсрэг урсгалын эгнээ рүү (үргэлжилсэн шугамыг давж ч) гарч болох бөгөөд өөдөөс ирж буй тээврийн хэрэгсэлд зам тавина. Арын тээврийн хэрэгсэлд үүрэг хүлээхгүй.',
    },
    tiles: signAt(
      withRows(column(ROWS), [2, 3, 4], { solidLine: true }),
      [0, 2],
      [{ type: 'roadworks', dir: 'n' }],
    ),
    player: { at: [0, 0], dir: 'n' },
    traffic: [
      { id: 'works', kind: 'works', route: { at: [0, 3], dir: 'n' }, speedKmh: 0 },
      { id: 'tractor', kind: 'truck', route: { at: [0, 6], dir: 's' }, speedKmh: 35, delayS: 2 },
    ],
    passing: [{ fromM: 96, toM: 146, allowed: true }],
    rules: ['yieldOncoming'],
    flaw: 'noYield',
    flawReason: REASON.yieldOncoming,
    questions: ['9.25', '10.8', '10.9', '6.6', '9.28'],
  },
  {
    ...BASE,
    id: '9.19',
    position: 19,
    title: 'Эсрэг талд саад: та чигээрээ давуу',
    task: 'Эсрэг талын эгнээнд эвдэрсэн ачааны машин зогсож, өөдөөс ирэх машин түүнийг тойрох гэж байна. Та чигээрээ явж байгаа тул давуу эрхтэй: цагт 60 км-ээс бүү хэтрүүлж, зогсолтгүй яв — тэр танд зам тавина.',
    law: {
      clause: null,
      text: 'Саадыг тойрох гэж буй өөдөөс ирэгч чигээрээ явж буй танд зам тавина. Буцаж эргэх бол та түүнд давуу эрхгүй.',
    },
    tiles: column(ROWS),
    player: { at: [0, 0], dir: 'n' },
    traffic: [
      { id: 'broken', kind: 'truck', route: { at: [0, 4], dir: 's', lane: 0 }, speedKmh: 0 },
      {
        id: 'car',
        kind: 'car',
        route: { at: [0, 6], dir: 's', pass: [50, 95] },
        speedKmh: 40,
      },
    ],
    rules: [],
    flaw: 'speed',
    flawReason: REASON.speed(60),
    questions: ['9.26', '9.27'],
  },
];
