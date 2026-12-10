// Бүлэг 10 — Тээврийн хэрэгсэл байрлан явах.
import { column, plus } from './tiles';
import type { SimLevel } from './types';

const BASE = { chapter: 10, limitKmh: 60 } as const;

export const CHAPTER_10: SimLevel[] = [
  {
    ...BASE,
    id: '10.1',
    position: 1,
    title: 'Замын баруун талаар',
    task: 'Замын баруун талын эгнээгээр замын төгсгөл хүртэл яв. Эсрэг урсгалын эгнээнд бүү ор.',
    law: {
      clause: null,
      text: 'Тээврийн хэрэгсэл зорчих хэсгийн баруун талаар явна. Эсрэг урсгалын эгнээ бол эсрэгээс ирж буй машинуудын зам.',
    },
    tiles: column([0, 1, 2, 3, 4, 5]),
    player: { at: [0, 0], dir: 'n' },
    traffic: [0, 6, 12].map((delayS, i) => ({
      id: `oncoming${i}`,
      kind: 'car' as const,
      route: { at: [0, 5] as [number, number], dir: 's' as const },
      speedKmh: 50,
      delayS,
    })),
    rules: [],
    flaw: 'oncomingLane',
    flawReason: 'Эсрэг урсгалын эгнээнд орлоо.',
  },
  {
    ...BASE,
    id: '10.2',
    position: 2,
    title: '2 секундийн зай',
    task: 'Урд машиныг дагаж яв. Түүнээс дор хаяж 1 секундийн зай барь (2 секунд бол аюулгүй).',
    law: {
      clause: null,
      text: 'Урд машин гэнэт тоормослоход мөргөхгүй байх зай барина. Урд машин өнгөрсөн цэгийг 2 секундийн дараа өнгөрч байвал зай хангалттай.',
    },
    tiles: column([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]),
    player: { at: [0, 0], dir: 'n' },
    traffic: [{ id: 'lead', kind: 'car', route: { at: [0, 1], dir: 'n' }, speedKmh: 30 }],
    rules: ['followDistance'],
    flaw: 'tailgate',
    flawReason: 'Урд машинаас хэт ойртлоо.',
  },
  {
    ...BASE,
    id: '10.3',
    position: 3,
    title: 'Баруун эгнээнд',
    task: 'Та зүүн эгнээнд байна. Баруун дохио (E) асааж, баруун эгнээнд шилжээд замын төгсгөл хүртэл яв.',
    law: {
      clause: null,
      text: 'Олон эгнээтэй замд баруун эгнээ чөлөөтэй бол түүгээр явна. Эгнээ солихоос өмнө дохио өгнө.',
    },
    tiles: column([0, 1, 2, 3, 4, 5], { lanes: 2 }),
    player: { at: [0, 0], dir: 'n', lane: 1, laneChange: { afterM: 5, lane: 0 } },
    traffic: [{ id: 'oncoming', kind: 'car', route: { at: [0, 5], dir: 's' }, speedKmh: 50 }],
    rules: ['rightLane', 'signal'],
    flaw: 'wrongLane',
    flawReason: 'Баруун эгнээ чөлөөтэй байхад зүүн эгнээгээр явлаа.',
  },
  {
    ...BASE,
    id: '10.4',
    position: 4,
    title: 'Зүүн эргэх эгнээ',
    task: 'Уулзвараас зүүн тийш эргэнэ. Эхлээд зүүн дохио (Q) асааж зүүн эгнээнд шилж, ногоон гэрлээр эргэ.',
    law: {
      clause: null,
      text: 'Зүүн тийш эргэхийн өмнө тухайн чиглэлийн хамгийн зүүн эгнээнд урьдчилан байрлаж, дохио өгнө.',
    },
    tiles: plus(2, { control: 'light' }, { lanes: 2 }),
    player: { at: [0, 0], dir: 'n', lane: 0, laneChange: { afterM: 15, lane: 1 }, turns: ['left'] },
    light: { greenS: 25, offsetS: 0 },
    rules: ['laneForTurn', 'signal', 'redLight'],
    flaw: 'wrongLane',
    flawReason: 'Эргэх эгнээнээс эргэсэнгүй.',
  },
];
