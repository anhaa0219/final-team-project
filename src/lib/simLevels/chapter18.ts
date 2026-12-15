// Бүлэг 18 — Хорооллын доторх хөдөлгөөн: 20 км/ц, явган хүн тэргүүнд, хорооллоос болгоомжтой гарах.
import { REASON } from './common';
import { column, plus, signAt, tee, withRows } from './tiles';
import type { SimLevel } from './types';

const BASE = { chapter: 18, limitKmh: 20 } as const;
const YARD = { limitKmh: 20, living: true } as const;

export const CHAPTER_18: SimLevel[] = [
  {
    ...BASE,
    id: '18.1',
    position: 1,
    title: 'Хороолол 20',
    task: '"Хороолол" бүсэд цагт 20 км-ээс бүү хэтрүүл. Гудамжаар төгсгөл хүртэл яв.',
    law: {
      clause: null,
      text: 'Хорооллын доторх замд тээврийн хэрэгслийн хурд цагт 20 км-ээс хэтрэхгүй.',
    },
    tiles: signAt(column([0, 1, 2, 3, 4, 5], YARD), [0, 0], [{ type: 'speed20', dir: 'n' }]),
    player: { at: [0, 0], dir: 'n' },
    rules: [],
    flaw: 'speed',
    flawReason: REASON.speed(20),
    questions: ['5.84', '11.16', '18.2'],
  },
  {
    ...BASE,
    id: '18.2',
    position: 2,
    title: 'Тоглоомын талбайн дэргэд',
    task: 'Хүүхдийн тоглоомын талбайн дэргэд хүүхдүүд замаар гарч байна. 20 км/ц-аас бүү хэтрүүл, хүүхдүүдэд зам тавь.',
    law: {
      clause: null,
      text: 'Хороолол дотор явган зорчигч давуу эрхтэй: жолооч тэдэнд саад болохгүй, шаардлагатай бол зогсоно.',
    },
    tiles: signAt(
      withRows(column([0, 1, 2, 3, 4, 5], YARD), [2, 4], { crosswalk: true }),
      [0, 1],
      [{ type: 'children', dir: 'n' }],
    ),
    player: { at: [0, 0], dir: 'n' },
    walkers: [
      { id: 'kid1', crosswalk: 0, fromSide: 'right', triggerM: 25 },
      { id: 'kid2', crosswalk: 1, fromSide: 'left', triggerM: 25 },
    ],
    rules: ['yieldPedestrian'],
    flaw: 'noYield',
    flawReason: REASON.yieldWalker,
    questions: ['18.1'],
  },
  {
    ...BASE,
    id: '18.3',
    position: 3,
    title: 'Хорооллоос гарах',
    task: 'Хорооллоос гол зам руу гарч байна: гол замаар явж буй бүх машинд зам тавь. Зүүн дохио (Q) асааж зүүн тийш эргэ.',
    law: {
      clause: null,
      text: 'Хорооллоос гарахдаа замаар явж буй бусад оролцогчдод зам тавина.',
    },
    tiles: tee(
      2,
      {
        control: 'main',
        mainAxis: 'ew',
        signs: [
          { type: 'giveWay', dir: 'n' },
          { type: 'mainRoad', dir: 'e' },
          { type: 'mainRoad', dir: 'w' },
        ],
      },
      'n',
    ).map((tile) => (tile.at[0] === 0 && tile.at[1] < 2 ? { ...tile, ...YARD } : tile)),
    limitKmh: 60,
    player: { at: [0, 0], dir: 'n', turns: ['left'] },
    traffic: [
      ...[52, 63].map((startAtPlayerM, i) => ({
        id: `main${i}`,
        kind: 'car' as const,
        route: { at: [-2, 2] as [number, number], dir: 'e' as const },
        speedKmh: 45,
        startAtPlayerM,
      })),
    ],
    rules: ['yieldVehicle', 'signal'],
    flaw: 'noYield',
    flawReason: REASON.yieldCar,
    questions: ['18.9'],
  },
  {
    ...BASE,
    id: '18.4',
    position: 4,
    title: 'Хороолол руу эргэх',
    task: 'Баруун дохио (E) асааж хороолол руу эргэ. Эргэж орох гарцаар хүн гарч байна: зам тавь.',
    law: {
      clause: null,
      text: 'Хороолол руу эргэхдээ хурдаа бууруулж, явган зорчигчдод зам тавина.',
    },
    // The street the player turns right into is the yard.
    tiles: plus(2, { control: 'none', crosswalks: true }).map((tile) =>
      tile.kind === 'road' && tile.axis === 'ew' && tile.at[0] > 0 ? { ...tile, ...YARD } : tile,
    ),
    limitKmh: 40,
    player: { at: [0, 0], dir: 'n', turns: ['right'] },
    walkers: [{ id: 'walker', crosswalk: 1, fromSide: 'left', triggerM: 30 }],
    rules: ['yieldPedestrian', 'signal'],
    flaw: 'noYield',
    flawReason: REASON.yieldWalker,
    questions: ['18.10'],
  },
  {
    ...BASE,
    id: '18.5',
    position: 5,
    title: 'Хашааны дундуур',
    task: 'Хороолол дундуур баруун тийш эргээд (E), дараагийн уулзвараас зүүн тийш (Q) эргэ. Хурдаа 20-оос бүү хэтрүүл.',
    law: {
      clause: null,
      text: 'Хороолол дундуур дайран өнгөрөх хөдөлгөөн хийхгүй, зөвхөн очих газартаа удаан, болгоомжтой явна.',
    },
    tiles: [
      ...column([0, 1], YARD),
      { kind: 'cross', at: [0, 2], control: 'none' },
      { kind: 'road', at: [0, 3], axis: 'ns', ...YARD },
      { kind: 'road', at: [-1, 2], axis: 'ew', ...YARD },
      { kind: 'road', at: [1, 2], axis: 'ew', ...YARD },
      { kind: 'cross', at: [2, 2], control: 'none' },
      { kind: 'road', at: [2, 3], axis: 'ns', ...YARD },
      { kind: 'road', at: [2, 4], axis: 'ns', ...YARD },
      { kind: 'road', at: [2, 1], axis: 'ns', ...YARD },
      { kind: 'road', at: [3, 2], axis: 'ew', ...YARD },
    ],
    player: { at: [0, 0], dir: 'n', turns: ['right', 'left'] },
    rules: ['signal'],
    flaw: 'speed',
    flawReason: REASON.speed(20),
  },
  {
    ...BASE,
    id: '18.6',
    position: 6,
    title: 'Хороололд гүйцэхгүй',
    task: 'Хорооллын дотор урд удаан ачааны машин явж байна. Хорооллын дотор гүйцэж түрүүлэхийг хориглоно: араас нь зайтай яв.',
    law: {
      clause: null,
      text: 'Хороолол, сургууль орчмын бүсэд гүйцэж түрүүлэхийг хориглоно.',
    },
    tiles: signAt(column([0, 1, 2, 3, 4, 5], YARD), [0, 0], [{ type: 'speed20', dir: 'n' }]),
    player: { at: [0, 0], dir: 'n' },
    traffic: [{ id: 'lead', kind: 'truck', route: { at: [0, 1], dir: 'n' }, speedKmh: 12 }],
    passing: [{ fromM: 10, toM: 230, allowed: false }],
    rules: [],
    flaw: 'badOvertake',
    flawReason: REASON.pass,
    questions: ['18.3'],
  },
];
