// Бүлэг 5 — нарийссан хэсэг ба саад: эсрэг урсгалын давуу эрх, саадыг аль талаар тойрох тэмдэг.
import { REASON } from '../common';
import { column, plus, signAt, withRows } from '../tiles';
import type { SimLevel, TrafficDef } from '../types';

const BASE = { chapter: 5, limitKmh: 60 } as const;
const ROWS = [0, 1, 2, 3, 4, 5, 6];

/** A road-works barrier standing in `lane` of the northbound road at `row`. */
function barrier(id: string, row: number, lane: number, keepSide?: 'right' | 'both'): TrafficDef {
  return { id, kind: 'works', route: { at: [0, row], dir: 'n', lane }, speedKmh: 0, keepSide };
}

export const OBSTACLES: SimLevel[] = [
  {
    ...BASE,
    id: '5.27',
    position: 27,
    title: 'Эсрэг урсгалаас давуу эрхтэй',
    task: 'Таны өмнө "Эсрэг урсгалаас давуу эрхтэй" тэмдэг: замын ажлын саадыг түрүүлж тойрох эрх танд бий, өөдөөс ирэх ачааны машин хүлээнэ. Саадыг тойрсны дараа эгнээндээ буц.',
    law: {
      clause: null,
      text: '"Эсрэг урсгалаас давуу эрхтэй" тэмдэг нарийссан хэсгийг өөдөөс ирэх тээврийн хэрэгслээс түрүүлж нэвтрэх эрх олгоно. Эсрэг урсгалын эгнээг зөвхөн саад тойроход ашиглана.',
    },
    tiles: signAt(
      signAt(column(ROWS), [0, 2], [{ type: 'oncomingPriority', dir: 'n' }]),
      [0, 4],
      [{ type: 'oncomingYield', dir: 's' }],
    ),
    player: { at: [0, 0], dir: 'n' },
    traffic: [
      barrier('works', 3, 0),
      {
        id: 'truck',
        kind: 'truck',
        route: { at: [0, 5], dir: 's' },
        speedKmh: 35,
        stopAtM: 70,
        goAfterS: 18,
      },
    ],
    passing: [{ fromM: 96, toM: 146, allowed: true }],
    rules: [],
    flaw: 'oncomingLane',
    flawReason: REASON.oncoming,
    questions: ['5.48'],
  },
  {
    ...BASE,
    id: '5.28',
    position: 28,
    title: 'Гүүрэн дээр эсрэг урсгалд зам тавих',
    task: 'Гүүрний өмнө "Эсрэг урсгалд давуу эрх олгох" тэмдэг: гүүрэн дээр таны эгнээ хаалттай. Өөдөөс ирж буй машиныг өнгөрөөгөөд тойр — тэр алс байвал саад болохгүй тул шууд явж болно.',
    law: {
      clause: null,
      text: '"Эсрэг урсгалд давуу эрх олгох" тэмдэгтэй нарийссан хэсэгт (гүүр г.м.) орохын өмнө өөдөөс яваа тээврийн хэрэгсэлд зам тавина. Өөдөөс ирэгчид саад болохгүй бол зэрэг нэвтэрч болно.',
    },
    tiles: signAt(
      signAt(
        withRows(column(ROWS), [2, 3], { feature: 'bridge' }),
        [0, 1],
        [{ type: 'oncomingYield', dir: 'n' }],
      ),
      [0, 4],
      [{ type: 'oncomingPriority', dir: 's' }],
    ),
    player: { at: [0, 0], dir: 'n' },
    traffic: [
      barrier('works', 3, 0),
      { id: 'truck', kind: 'truck', route: { at: [0, 6], dir: 's' }, speedKmh: 40, delayS: 3 },
    ],
    passing: [{ fromM: 96, toM: 146, allowed: true }],
    rules: ['yieldOncoming'],
    flaw: 'noYield',
    flawReason: REASON.yieldOncoming,
    questions: ['5.49', '5.50'],
  },
  {
    ...BASE,
    id: '5.29',
    position: 29,
    title: '"Саадыг баруун талаар тойрно"',
    task: 'Зүүн эгнээнд "Саадыг баруун талаар тойрно" тэмдэгтэй хашлага бий: түүнийг баруун эгнээгээр тойр. Хашлагыг өнгөрөөд зүүн дохио (Q) асааж зүүн эгнээнд шилж, уулзварт зүүн тийш эргэ — тэмдэг үүнийг хориглохгүй.',
    law: {
      clause: null,
      text: '"Саадыг баруун талаар тойрно" тэмдэг саадыг зөвхөн баруун талаар нь тойрохыг заана. Саадын дараах уулзварт зүүн тийш эргэхийг хориглохгүй.',
    },
    tiles: plus(4, { control: 'none' }, { lanes: 2 }),
    player: {
      at: [0, 0],
      dir: 'n',
      lane: 0,
      laneChange: { afterM: 104, lane: 1 },
      turns: ['left'],
    },
    flawRoute: { lane: 1, laneChange: undefined, pass: [62, 100] },
    traffic: [barrier('barrier', 2, 1, 'right')],
    rules: ['signal'],
    flaw: 'wrongLane',
    flawReason: REASON.keepSide,
    questions: ['5.71', '5.69'],
  },
  {
    ...BASE,
    id: '5.30',
    position: 30,
    title: '"Саадыг хоёр талаар тойрно"',
    task: 'Нэг чигийн замд "Саадыг хоёр талаар тойрно" тэмдэгтэй хашлага таны эгнээнд байна: аль ч талаар нь тойрч болно. Зүүн дохио (Q) асааж зүүн эгнээ рүү шилжиж тойр.',
    law: {
      clause: null,
      text: '"Саадыг хоёр талаар тойрно" тэмдэгтэй саадыг баруун, зүүн аль ч талаар нь тойрч болно. Эгнээ солихоос өмнө дохио өгнө.',
    },
    tiles: column(ROWS, { oneWay: 'n' }),
    player: { at: [0, 0], dir: 'n', laneChange: { afterM: 50, lane: 1 } },
    traffic: [barrier('barrier', 2, 0, 'both')],
    rules: ['signal'],
    flaw: 'noSignal',
    flawReason: REASON.signal,
    questions: ['5.72', '5.70'],
  },
];
