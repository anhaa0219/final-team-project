// Бүлэг 24 — Эмнэлгийн анхны тусламж: ослын газарт аюулгүй зогсох, тусламжид саад болохгүй байх.
import { REASON } from './common';
import { column, plus, signAt, withRows } from './tiles';
import type { SimLevel, TrafficDef } from './types';

const BASE = { chapter: 24, limitKmh: 60 } as const;
const NO_HAZARD = 'Зогсоод осол ослын дохио асаасангүй.';

/** Two crashed cars standing with hazard lights in the right lane of column 0. */
const crash = (row: number, stopAtM: number, lane = 0): TrafficDef[] =>
  [0, 7].map((gap, i) => ({
    id: `crash${i}`,
    kind: 'car' as const,
    route: { at: [0, row] as [number, number], dir: 'n' as const, lane },
    speedKmh: 15,
    stopAtM: stopAtM - gap,
    hazard: true,
  }));

export const CHAPTER_24: SimLevel[] = [
  {
    ...BASE,
    id: '24.1',
    position: 1,
    title: 'Урд осол болжээ',
    task: 'Урд осол болжээ. Ослын газраас өмнө ногоон хайрцагт зогсоод осол ослын дохио (H) асаа — тусламж үзүүлэхээс өмнө өөрийгөө хамгаал.',
    law: {
      clause: null,
      text: 'Осолд холбогдсон болон тусламж үзүүлэхээр зогссон жолооч осол ослын дохио асааж, анхааруулах тэмдэг тавьж, хэргийн газрыг хамгаална.',
    },
    tiles: column([0, 1, 2, 3, 4, 5]),
    player: { at: [0, 0], dir: 'n' },
    traffic: crash(3, 30),
    goal: { atM: 112, hazard: true },
    rules: [],
    flaw: 'noHazard',
    flawReason: NO_HAZARD,
    questions: ['8.1', '24.1'],
  },
  {
    ...BASE,
    id: '24.2',
    position: 2,
    title: 'Түргэн тусламжийг өнгөрөө',
    task: 'Ослын газар руу түргэн тусламж яарч байна. Баруун талаас дуут дохиотой ирэхэд нь зам тавь.',
    law: {
      clause: null,
      text: 'Тусгай дохиотой түргэн тусламжийн машинд саад болох нь хохирогчийн амь насанд аюултай: заавал зам тавина.',
    },
    tiles: plus(2, { control: 'none' }),
    player: { at: [0, 0], dir: 'n' },
    traffic: [
      {
        id: 'ambulance',
        kind: 'car',
        route: { at: [2, 2], dir: 'w' },
        speedKmh: 50,
        startAtPlayerM: 18,
        siren: true,
      },
    ],
    rules: ['yieldVehicle'],
    flaw: 'noYield',
    flawReason: REASON.yieldCar,
  },
  {
    ...BASE,
    limitKmh: 20,
    id: '24.3',
    position: 3,
    title: 'Ослын газрыг удаан өнгөрөх',
    task: 'Баруун эгнээнд осол болжээ. Зүүн дохио (Q) асааж зүүн эгнээгээр, цагт 20 км-ээс бүү хэтрүүлж болгоомжтой өнгөр.',
    law: {
      clause: null,
      text: 'Ослын газрын дэргэдүүр хурдаа эрс бууруулж өнгөрнө: зам дээр хүмүүс, хэлтэрхий байж болно. Харж зогсох нь түгжрэл, шинэ осол үүсгэнэ.',
    },
    tiles: signAt(
      withRows(column([0, 1, 2, 3, 4, 5, 6], { lanes: 2, limitKmh: 60 }), [2, 3, 4], {
        limitKmh: 20,
      }),
      [0, 2],
      [{ type: 'speed20', dir: 'n' }],
    ),
    player: { at: [0, 0], dir: 'n', lane: 0, laneChange: { afterM: 30, lane: 1 } },
    traffic: crash(3, 25),
    rules: ['signal'],
    flaw: 'speed',
    flawReason: REASON.speed(20),
  },
  {
    ...BASE,
    id: '24.4',
    position: 4,
    title: 'Гэрчээр үлдэх',
    task: 'Осол харсан тул гэрчээр үлдэнэ. Ослын газрыг өнгөрөөд ногоон хайрцагт зогсоод осол ослын дохио (H) асаа, 103 руу залга.',
    law: {
      clause: null,
      text: 'Осол гэрчилсэн жолооч зогсож, эмнэлгийн тусламж (103), цагдаа (102)-д мэдэгдэж, тэднийг ирэх хүртэл хүлээнэ.',
    },
    tiles: column([0, 1, 2, 3, 4, 5, 6], { lanes: 2 }),
    player: { at: [0, 0], dir: 'n', lane: 1, laneChange: { afterM: 150, lane: 0 } },
    traffic: crash(2, 20),
    goal: { atM: 200, hazard: true },
    rules: ['signal'],
    flaw: 'noHazard',
    flawReason: NO_HAZARD,
  },
  {
    ...BASE,
    id: '24.5',
    position: 5,
    title: 'Тусламж үзүүлэгчид',
    task: 'Ослын газарт хүмүүс замаар гарч байна. Хурдаа бууруулж, замаар гарч буй хүмүүст зам тавь.',
    law: {
      clause: null,
      text: 'Ослын газарт тусламж үзүүлж буй хүмүүс зам руу гарч болно: тэдэнд зам тавьж, зогсоход бэлэн явна.',
    },
    tiles: withRows(column([0, 1, 2, 3, 4, 5], { lanes: 2 }), [3], { crosswalk: true }),
    player: { at: [0, 0], dir: 'n', lane: 1 },
    traffic: crash(1, 80),
    walkers: [
      { id: 'helper1', crosswalk: 0, fromSide: 'right', triggerM: 60 },
      { id: 'helper2', crosswalk: 0, fromSide: 'left', triggerM: 45 },
    ],
    rules: ['yieldPedestrian'],
    flaw: 'noYield',
    flawReason: REASON.yieldWalker,
  },
];
