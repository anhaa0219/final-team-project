// Бүлэг 23 — Тээврийн хэрэгслийг аюулгүй жолоодох онол: урьдчилан харах, зай, хурд, шийдвэр.
import { leader, REASON, RED_ON_ARRIVAL } from './common';
import { column, plus, signAt, withRows } from './tiles';
import type { SimLevel } from './types';

const BASE = { chapter: 23, limitKmh: 60 } as const;

export const CHAPTER_23: SimLevel[] = [
  {
    ...BASE,
    id: '23.1',
    position: 1,
    title: 'Урд машин гэнэт зогсоно',
    task: 'Урд машин удахгүй гэнэт зогсоно. Хангалттай зай барьж, мөргөлгүй зогсоход бэлэн яв.',
    law: {
      clause: null,
      text: 'Хариу үйлдлийн хугацаа ~1 секунд: энэ хугацаанд машин тоормослолгүй явсаар байна. Зай нь хариу үйлдэл + тоормосны замаас их байх ёстой.',
    },
    tiles: plus(4, { control: 'light' }),
    player: { at: [0, 0], dir: 'n' },
    light: { greenS: 12, offsetS: 16 },
    traffic: [leader('car', 30)],
    rules: ['followDistance', 'redLight'],
    flaw: 'tailgate',
    flawReason: REASON.distance,
    questions: ['11.20'],
  },
  {
    ...BASE,
    id: '23.2',
    position: 2,
    title: 'Харагдахгүй газраас хүн',
    task: 'Зогссон автобусны цаанаас хүн гарч ирж магадгүй. Хурдаа бууруулж, гарцанд хүн байвал зогс.',
    law: {
      clause: null,
      text: 'Урьдчилан харах: харагдахгүй хэсгээс аюул гарч болзошгүй газарт хурдаа бууруулж, зогсоход бэлэн байна.',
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
      },
    ],
    walkers: [{ id: 'walker', crosswalk: 0, fromSide: 'right', triggerM: 55 }],
    rules: ['yieldPedestrian'],
    flaw: 'noYield',
    flawReason: REASON.yieldWalker,
  },
  {
    ...BASE,
    limitKmh: 40,
    id: '23.3',
    position: 3,
    title: 'Сургуулийн ойролцоо',
    task: 'Сургуулийн ойролцоо "40" бүс. Хүүхэд гэнэт гарч ирж болзошгүй тул 40-өөс бүү хэтрүүл.',
    law: {
      clause: null,
      text: 'Хурд 60-аас 40 болоход зогсох зай бараг хоёр дахин богиносно. Эрсдэлтэй газарт хурдаа урьдчилан бууруулна.',
    },
    tiles: signAt(
      signAt(
        withRows(
          withRows(column([0, 1, 2, 3, 4, 5, 6], { limitKmh: 60 }), [2, 3, 4], { limitKmh: 40 }),
          [3],
          { crosswalk: true },
        ),
        [0, 1],
        [{ type: 'children', dir: 'n' }],
      ),
      [0, 2],
      [{ type: 'speed40', dir: 'n' }],
    ),
    player: { at: [0, 0], dir: 'n' },
    walkers: [{ id: 'kid', crosswalk: 0, fromSide: 'left', triggerM: 35 }],
    rules: ['yieldPedestrian'],
    flaw: 'speed',
    flawReason: REASON.speed(40),
  },
  {
    ...BASE,
    id: '23.4',
    position: 4,
    title: 'Шар гэрэлд хурдлахгүй',
    task: 'Гэрэл өөрчлөгдөхөд яарахгүй. Улаан гэрэлд зогсоод, ногоон асахад зүүн тийш эргэ (Q).',
    law: {
      clause: null,
      text: 'Гэрэл солигдохыг "амжих" гэж хурдлах нь уулзварын ослын гол шалтгаан. Улаан, шар гэрэлд зогсоход бэлэн байна.',
    },
    tiles: plus(2, { control: 'light', crosswalks: true }),
    player: { at: [0, 0], dir: 'n', turns: ['left'] },
    light: RED_ON_ARRIVAL,
    rules: ['redLight', 'signal'],
    flaw: 'runRed',
    flawReason: REASON.red,
    questions: ['7.15'],
  },
  {
    ...BASE,
    id: '23.5',
    position: 5,
    title: 'Эсрэг урсгалаас зайтай',
    task: 'Нарийн замаар эсрэгээс том машинууд ирнэ. Өөрийн эгнээнд, баруун талдаа барьж яв.',
    law: {
      clause: null,
      text: 'Эсрэг урсгалтай мөргөлдөх нь хамгийн аюултай осол. Эгнээндээ тогтвортой явж, эсрэг урсгал руу хэзээ ч гарахгүй.',
    },
    tiles: column([0, 1, 2, 3, 4, 5, 6]),
    player: { at: [0, 0], dir: 'n' },
    traffic: [
      { id: 'truck', kind: 'truck', route: { at: [0, 6], dir: 's' }, speedKmh: 50 },
      { id: 'bus', kind: 'bus', route: { at: [0, 6], dir: 's' }, speedKmh: 50, delayS: 5 },
      { id: 'car', kind: 'car', route: { at: [0, 6], dir: 's' }, speedKmh: 50, delayS: 9 },
    ],
    rules: [],
    flaw: 'oncomingLane',
    flawReason: REASON.oncoming,
  },
];
