// Бүлэг 9 — эгц өгсүүр, уруу дээрх саад, тойруу хэсэгт буцаж эргэхгүй, хоёр эгнээтэй тойрог.
import { REASON } from '../common';
import { column, plus, sBend, withRows } from '../tiles';
import type { SimLevel, TrafficDef } from '../types';

const BASE = { chapter: 9, limitKmh: 60 } as const;
const HILL_LAW =
  'Эгц өгсүүр, уруугийн тэмдэгтэй хэсэгт саад тохиолдвол саад хаана байгаагаас үл хамааран уруудаж яваа жолооч өгсөж яваа тээврийн хэрэгсэлд зам тавина.';

/** A road-works barrier standing in the rightmost lane of traffic going `dir` at `row`. */
function barrier(row: number, dir: 'n' | 's'): TrafficDef {
  return { id: 'works', kind: 'works', route: { at: [0, row], dir }, speedKmh: 0 };
}

export const HILLS: SimLevel[] = [
  {
    ...BASE,
    id: '9.38',
    position: 38,
    title: 'Уруудахдаа өгсөгчид зам тавь',
    task: 'Та эгц уруугаар доош явна. Өөдөөс өгсөж яваа ачааны машины эгнээнд замын ажлын хашлага байна: ачааны машин хашлагыг тойрох хүртэл эгнээндээ зогсож хүлээгээд, дараа нь цааш яв.',
    law: { clause: null, text: HILL_LAW },
    tiles: withRows(column([0, 1, 2, 3, 4, 5, 6, 7]), [2, 3, 4, 5], { slope: 's' }),
    player: { at: [0, 0], dir: 'n' },
    traffic: [
      barrier(3, 's'),
      {
        id: 'truck',
        kind: 'truck',
        route: { at: [0, 7], dir: 's', pass: [125, 200] },
        speedKmh: 30,
      },
    ],
    rules: ['yieldUphill'],
    flaw: 'noYield',
    flawReason: REASON.uphill,
    questions: ['9.29'],
  },
  {
    ...BASE,
    id: '9.39',
    position: 39,
    title: 'Өгсөхдөө саадаа тойр',
    task: 'Та эгц өгсүүрээр өгсөж явна. Таны эгнээнд замын ажлын хашлага байна, өөдөөс машин уруудаж ирнэ: тэр танд зам тавина. Хашлагыг тойроод эгнээндээ буц — эсрэг эгнээг зөвхөн тойроход ашигла.',
    law: {
      clause: null,
      text: `${HILL_LAW} Эсрэг урсгалын эгнээг зөвхөн саад тойроход ашиглана.`,
    },
    tiles: withRows(column([0, 1, 2, 3, 4, 5, 6]), [1, 2, 3, 4, 5], { slope: 'n' }),
    player: { at: [0, 0], dir: 'n', pass: [96, 146] },
    traffic: [
      barrier(3, 'n'),
      { id: 'down', kind: 'car', route: { at: [0, 6], dir: 's' }, speedKmh: 40 },
    ],
    passing: [{ fromM: 96, toM: 146, allowed: true }],
    rules: [],
    flaw: 'oncomingLane',
    flawReason: REASON.oncoming,
    questions: ['9.30'],
  },
  {
    ...BASE,
    id: '9.40',
    position: 40,
    title: 'Тойруу хэсэгт буцаж эргэхгүй',
    task: 'Буцаад гэр лүүгээ явна. Тойруу хэсэгт зам 100 м-ээс цааш харагдахгүй тул буцаж эргэж болохгүй: тойруунуудыг өнгөрөөд, шулуун хэсэгт гарсны дараа эргэ.',
    law: {
      clause: null,
      text: 'Замын харагдах зай аль нэг чигт 100 м-ээс бага хэсэгт (тойруу, өгсүүрийн орой) буцаж эргэхийг хориглоно.',
    },
    tiles: sBend(3, 5),
    player: { at: [0, 0], dir: 'n', turns: ['right', 'left', 'right', 'left'], uTurnAtM: 330 },
    noUTurnM: [
      [92, 136],
      [136, 270],
    ],
    rules: [],
    flaw: 'badUTurn',
    flawReason: REASON.uTurn,
    questions: ['9.70'],
  },
  {
    ...BASE,
    id: '9.41',
    position: 41,
    title: 'Тойрогт эгнээгээ барь',
    task: 'Тойрогт хоёр эгнээний аль алинаас нь орж болно. Баруун эгнээгээрээ орж тойргийг чигээрээ гар. Зүүн эгнээгээр зэрэгцэн яваа машины урд эгнээ сольж, түүний замыг бүү огтол.',
    law: {
      clause: null,
      text: 'Тэмдэг, тэмдэглэлээр хязгаарлаагүй бол тойрог руу аль ч эгнээнээс орж болно. Эгнээ солихдоо зэрэгцэн яваа тээврийн хэрэгсэлд зам тавина.',
    },
    tiles: plus(2, { control: 'none', round: true }, { lanes: 2 }),
    player: { at: [0, 0], dir: 'n', lane: 0 },
    traffic: [
      {
        id: 'alongside',
        kind: 'car',
        route: { at: [0, 0], dir: 'n', lane: 1 },
        speedKmh: 50,
        delayS: 4.8,
      },
    ],
    flawRoute: { laneChange: { afterM: 40, lane: 1 } },
    rules: ['yieldMerge'],
    flaw: 'noYield',
    flawReason: REASON.yieldMerge,
    questions: ['9.38', '9.57'],
  },
];
