// Бүлэг 9 — зэргэлдээх нутаг дэвсгэр: хашаа, шатахуун станц руу орох, тэндээс гарах.
import { REASON } from '../common';
import { withDriveway } from '../driveways';
import { column, signAt } from '../tiles';
import type { SimLevel, TileSign, TrafficDef } from '../types';

const BASE = { chapter: 9, limitKmh: 60 } as const;
const ROWS = [0, 1, 2, 3, 4];
const FUEL: TileSign = { type: 'fuel', dir: 'n' };
const FOOTWAY = { cross: { footway: true } };
const INTO_YARD =
  'Замын зэргэлдээх нутаг дэвсгэр (хашаа, шатахуун станц) руу эргэхдээ таны замыг огтлох явган зорчигчид, зүүн тийш эргэх бол өөдөөс ирж буй тээврийн хэрэгсэлд зам тавина.';
const OUT_OF_YARD =
  'Замын зэргэлдээх нутаг дэвсгэрээс гарч буй жолооч явган хүний замаар явж буй хүнд болон зорчих хэсгээр явж буй бүх тээврийн хэрэгсэлд зам тавина.';

/** A truck coming south along column 0 from row 4. */
const oncomingTruck = (startAtPlayerM: number): TrafficDef => ({
  id: 'truck',
  kind: 'truck',
  route: { at: [0, 4], dir: 's' },
  speedKmh: 40,
  startAtPlayerM,
});

export const YARDS: SimLevel[] = [
  {
    ...BASE,
    id: '9.26',
    position: 26,
    title: 'Хашаа руу зүүн тийш',
    task: 'Зүүн гар талын хашаа руу эргэж орно. Зүүн дохио (Q) асааж, өөдөөс ирж буй ачааны машиныг өнгөрөөгөөд эргэ. Хашаанаас гарах гэж буй машин харин танд зам тавина.',
    law: { clause: null, text: INTO_YARD },
    tiles: withDriveway(column(ROWS), 2, 'left'),
    player: { at: [0, 0], dir: 'n', turns: ['left'] },
    traffic: [
      oncomingTruck(16),
      {
        id: 'red',
        kind: 'car',
        route: { at: [-1, 2], dir: 'e', turns: ['right'] },
        speedKmh: 20,
        startAtPlayerM: 10,
      },
    ],
    rules: ['yieldVehicle', 'signal'],
    flaw: 'noYield',
    flawReason: REASON.yieldCar,
    questions: ['9.13'],
  },
  {
    ...BASE,
    id: '9.27',
    position: 27,
    title: 'Хашаа руу: машин ба явган хүн',
    task: 'Зүүн гар талын хашаа руу эргэнэ. Зүүн дохио (Q) асааж, өөдөөс ирэх ачааны машиныг өнгөрөө, дараа нь хашааны амсрыг явган хүний замаар хөндлөн гарч буй хүмүүст зам тавь.',
    law: { clause: null, text: INTO_YARD },
    tiles: withDriveway(column(ROWS), 2, 'left', FOOTWAY),
    player: { at: [0, 0], dir: 'n', turns: ['left'] },
    traffic: [oncomingTruck(16)],
    walkers: [
      { id: 'mother', crosswalk: 0, fromSide: 'right', triggerM: 30 },
      { id: 'boy', crosswalk: 0, fromSide: 'left', triggerM: 24 },
    ],
    rules: ['yieldVehicle', 'yieldPedestrian', 'signal'],
    flaw: 'noYield',
    flawReason: REASON.yieldCar,
    questions: ['9.18'],
  },
  {
    ...BASE,
    id: '9.28',
    position: 28,
    title: 'Хашаа руу баруун тийш',
    task: 'Баруун гар талын хашаа руу эргэнэ. Баруун дохио (E) асааж, хашааны амсрыг явган хүний замаар хөндлөн гарч буй хүнд зам тавиад ор.',
    law: { clause: null, text: INTO_YARD },
    tiles: withDriveway(column(ROWS), 2, 'right', FOOTWAY),
    player: { at: [0, 0], dir: 'n', turns: ['right'] },
    walkers: [{ id: 'man', crosswalk: 0, fromSide: 'left', triggerM: 30 }],
    rules: ['yieldPedestrian', 'signal'],
    flaw: 'noYield',
    flawReason: REASON.yieldWalker,
    questions: ['9.17'],
  },
  {
    ...BASE,
    id: '9.29',
    position: 29,
    title: 'Хашаанаас гарч зүүн тийш',
    task: 'Хашаанаас гарч зүүн тийш эргэнэ. Явган хүний замаар явж буй хүнд, дараа нь зүүн талаас ирэх машин, баруун талаас ирэх ачааны машин — бүгдэд нь зам тавь. Зүүн дохио (Q) асаа.',
    law: { clause: null, text: OUT_OF_YARD },
    tiles: withDriveway(column(ROWS), 2, 'right', FOOTWAY),
    player: { at: [1, 2], dir: 'w', turns: ['left'] },
    traffic: [
      { id: 'red', kind: 'car', route: { at: [0, 0], dir: 'n' }, speedKmh: 40, delayS: 2.5 },
      { ...oncomingTruck(0), delayS: 3.5 },
    ],
    walkers: [{ id: 'man', crosswalk: 0, fromSide: 'right', delayS: 4 }],
    rules: ['yieldVehicle', 'yieldPedestrian', 'signal'],
    flaw: 'noYield',
    flawReason: REASON.yieldCar,
    questions: ['9.16', '9.19'],
  },
  {
    ...BASE,
    id: '9.30',
    position: 30,
    title: 'Шатахуун станцаас гарах',
    task: 'Шатахуун түгээх станцаас гарч баруун тийш эргэнэ. Баруун дохио (E) асааж, зүүн талаас ирэх ачааны машин, өөдөөс ирэх автобус хоёуланг нь өнгөрөөгөөд гар.',
    law: { clause: null, text: OUT_OF_YARD },
    tiles: signAt(withDriveway(column(ROWS), 2, 'right'), [0, 1], [FUEL]),
    player: { at: [1, 2], dir: 'w', turns: ['right'] },
    traffic: [
      { id: 'truck', kind: 'truck', route: { at: [0, 0], dir: 'n' }, speedKmh: 40, delayS: 2.5 },
      { id: 'bus', kind: 'bus', route: { at: [0, 4], dir: 's' }, speedKmh: 40, delayS: 1 },
    ],
    rules: ['yieldVehicle', 'signal'],
    flaw: 'noYield',
    flawReason: REASON.yieldCar,
    questions: ['9.24'],
  },
  {
    ...BASE,
    id: '9.31',
    position: 31,
    title: 'Чигээрээ: гарч буй нь зам тавина',
    task: 'Та чигээрээ явж байна. Шатахуун станц, хорооллоос гарч буй машинууд, өөдөөс ирээд хороолол руу зүүн тийш эргэх машин танд зам тавина. Цагт 60 км-ээс бүү хэтрүүлж, зогсолтгүй яв.',
    law: {
      clause: null,
      text: 'Зэргэлдээх нутаг дэвсгэр (шатахуун станц, орон сууцны хороолол)-ээс гарч буй жолооч, мөн өөдөөс зүүн тийш эргэж буй жолооч чигээрээ явж буй танд зам тавина.',
    },
    tiles: signAt(
      withDriveway(withDriveway(column([0, 1, 2, 3, 4, 5, 6]), 2, 'right'), 4, 'right', {
        yard: { living: true },
      }),
      [0, 1],
      [FUEL],
    ),
    player: { at: [0, 0], dir: 'n' },
    traffic: [
      {
        id: 'fuelCar',
        kind: 'car',
        route: { at: [1, 2], dir: 'w', turns: ['left'] },
        speedKmh: 20,
      },
      {
        id: 'truck',
        kind: 'truck',
        route: { at: [1, 4], dir: 'w', turns: ['right'] },
        speedKmh: 20,
        delayS: 5,
      },
      {
        id: 'red',
        kind: 'car',
        route: { at: [0, 6], dir: 's', turns: ['left'] },
        speedKmh: 40,
        delayS: 6,
      },
    ],
    rules: ['yieldVehicle'],
    flaw: 'speed',
    flawReason: REASON.speed(60),
    questions: ['9.11', '9.14'],
  },
  {
    ...BASE,
    id: '9.32',
    position: 32,
    title: 'Шатахуун станцын амсарт буцаж эргэх',
    task: 'Шатахуун станцын амсарт буцаж эргэнэ. Зүүн дохио (Q) асааж, өөдөөс ирж буй ачааны машиныг өнгөрөө. Станцаас гарах гэж буй машин харин танд зам тавина.',
    law: {
      clause: null,
      text: 'Буцаж эргэхдээ өөдөөс чигээрээ ирж буй тээврийн хэрэгсэлд зам тавина. Шатахуун станцаас гарч буй жолооч буцаж эргэж буй танд зам тавина.',
    },
    tiles: signAt(withDriveway(column(ROWS), 2, 'right'), [0, 1], [FUEL]),
    player: { at: [0, 0], dir: 'n', turns: ['uturn'] },
    traffic: [
      oncomingTruck(16),
      {
        id: 'moto',
        kind: 'car',
        route: { at: [1, 2], dir: 'w', turns: ['left'] },
        speedKmh: 20,
        startAtPlayerM: 10,
      },
    ],
    rules: ['yieldVehicle', 'signal'],
    flaw: 'noYield',
    flawReason: REASON.yieldCar,
    questions: ['9.15', '9.21'],
  },
];
