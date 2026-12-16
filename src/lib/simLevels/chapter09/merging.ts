// Бүлэг 9 — замын захаас хөдлөх, зогсохоор захруу шилжих, эгнээ солих, зогсоолд замнал огтлолцох.
import { REASON } from '../common';
import { asYard } from '../driveways';
import { column, plus, signAt } from '../tiles';
import type { SimLevel } from '../types';

const BASE = { chapter: 9, limitKmh: 60 } as const;
const KERB_ROWS = [0, 1, 2, 3, 4, 5];
const KERB = { side: 'parking' } as const;
const LANES = { lanes: 2 } as const;
const FROM_KERB =
  'Хөдөлгөөн эхлэх, зогсохын өмнө чиг заах дохио өгнө. Замын захаас хөдөлж буй жолооч зорчих хэсгээр явж буй бүх тээврийн хэрэгсэлд, зогсохоор захруу шилжиж буйд ч зам тавина.';
const SWAP =
  'Эгнээ солихдоо зэрэгцээ эгнээгээр явж буй тээврийн хэрэгсэлд зам тавина. Зэрэгцэн явж байгаад зэрэг эгнээ солих үед зүүн талд яваа нь баруун талынхаа тээврийн хэрэгсэлд зам тавина.';

export const MERGING: SimLevel[] = [
  {
    ...BASE,
    id: '9.33',
    position: 33,
    title: 'Замын захаас хөдлөх',
    task: 'Та замын захад зогсож байна. Зүүн дохио (Q) асаа, араас ирж буй ачааны машиныг өнгөрөөгөөд зорчих хэсэг рүү гар.',
    law: { clause: null, text: FROM_KERB },
    tiles: column(KERB_ROWS, KERB),
    player: { at: [0, 1], dir: 'n', lane: -1, laneChange: { afterM: 10, lane: 0 } },
    traffic: [{ id: 'van', kind: 'truck', route: { at: [0, 0], dir: 'n' }, speedKmh: 40 }],
    rules: ['yieldMerge', 'signal'],
    flaw: 'noYield',
    flawReason: REASON.yieldMerge,
    questions: ['9.2', '9.5'],
  },
  {
    ...BASE,
    id: '9.34',
    position: 34,
    title: 'Зогсохоор захруу шилжих',
    task: 'Урд талын зогсоолд зогсоно. Замын захаас хөдлөх гэж буй ачааны машин танд зам тавина: түүнийг хүлээлгүй өнгөр. Баруун дохио (E) асааж захруу шилжээд ногоон хайрцагт зогс.',
    law: { clause: null, text: FROM_KERB },
    tiles: signAt(column(KERB_ROWS, KERB), [0, 3], [{ type: 'parking', dir: 'n' }]),
    player: { at: [0, 0], dir: 'n', lane: 0, laneChange: { afterM: 120, lane: -1 } },
    traffic: [
      {
        id: 'truck',
        kind: 'truck',
        route: { at: [0, 2], dir: 'n', lane: -1, laneChange: { afterM: 5, lane: 0 } },
        speedKmh: 30,
        startAtPlayerM: 50,
      },
    ],
    goal: { atM: 165, side: true },
    rules: ['yieldMerge', 'signal'],
    flaw: 'noSignal',
    flawReason: REASON.signal,
    questions: ['9.3', '9.4', '8.21'],
  },
  {
    ...BASE,
    id: '9.35',
    position: 35,
    title: 'Зүүн эгнээ рүү: чигээрээ яваад зам тавих',
    task: 'Зүүн эгнээ рүү шилжинэ. Зүүн эгнээгээр чигээрээ ирж буй ачааны машин давуу эрхтэй: түүнийг өнгөрөөгөөд зүүн дохио (Q) асааж шилж.',
    law: { clause: null, text: SWAP },
    tiles: column([0, 1, 2, 3, 4, 5, 6], LANES),
    player: { at: [0, 1], dir: 'n', lane: 0, laneChange: { afterM: 20, lane: 1 } },
    traffic: [
      {
        id: 'truck',
        kind: 'truck',
        route: { at: [0, 0], dir: 'n', lane: 1 },
        speedKmh: 50,
        delayS: 2,
      },
    ],
    rules: ['yieldMerge', 'signal'],
    flaw: 'noYield',
    flawReason: REASON.yieldMerge,
    questions: ['9.9'],
  },
  {
    ...BASE,
    id: '9.36',
    position: 36,
    title: 'Зэрэг эгнээ солих: зүүн тал нь зам тавина',
    task: 'Та зүүн эгнээнээс баруун эгнээ рүү, баруун эгнээний машин зүүн эгнээ рүү зэрэг шилжих гэж байна. Зүүн талд яваа та зам тавина: түүнийг түрүүлүүлээд баруун дохио (E) асааж шилж.',
    law: { clause: null, text: SWAP },
    tiles: column([0, 1, 2, 3, 4, 5, 6], LANES),
    player: { at: [0, 1], dir: 'n', lane: 1, laneChange: { afterM: 20, lane: 0 } },
    traffic: [
      {
        id: 'car',
        kind: 'car',
        route: { at: [0, 0], dir: 'n', lane: 0, laneChange: { afterM: 80, lane: 1 } },
        speedKmh: 50,
        delayS: 2,
      },
    ],
    rules: ['yieldMerge', 'signal'],
    flaw: 'noYield',
    flawReason: REASON.yieldMerge,
    questions: ['9.7', '9.10'],
  },
  {
    ...BASE,
    limitKmh: 20,
    id: '9.37',
    position: 37,
    title: 'Зогсоолын талбайд баруун гарын дүрэм',
    task: 'Зогсоолын талбайд дараалал тогтоогоогүй. Таны замналыг баруун талаас ирж буй ачааны машин огтлох гэж байна: түүнд зам тавиад чигээрээ яв. Цагт 20 км-ээс бүү хэтрүүл.',
    law: {
      clause: null,
      text: 'Зогсоол, хашаа зэрэг дараалал тогтоогоогүй газарт тээврийн хэрэгслийн замнал огтлолцвол баруун талаас ойртож буйд нь зам тавина.',
    },
    tiles: signAt(asYard(plus(2, { control: 'none' })), [0, 0], [{ type: 'parking', dir: 'n' }]),
    player: { at: [0, 0], dir: 'n' },
    traffic: [
      {
        id: 'truck',
        kind: 'truck',
        route: { at: [2, 2], dir: 'w' },
        speedKmh: 20,
        startAtPlayerM: 30,
      },
    ],
    rules: ['yieldVehicle'],
    flaw: 'noYield',
    flawReason: REASON.yieldCar,
    questions: ['9.22', '9.23'],
  },
];
