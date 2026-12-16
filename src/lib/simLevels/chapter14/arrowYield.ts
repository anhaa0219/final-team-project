// Бүлэг 14 — нэмэгдэл хэсгийн сумаар эргэхдээ хэнд зам тавих: эргэж орох замын явган хүн, шар
// тусгай гэрэлтэй машин (тэр давуу эрхгүй ч ногоон гэрлээр явж байна).
import { comes } from '../actors';
import { RED_ON_ARRIVAL, REASON } from '../common';
import { plus } from '../tiles';
import type { SimLevel, Tile } from '../types';

const BASE = { chapter: 14, limitKmh: 60, flaw: 'noYield' } as const;
const ARROW_LAW =
  'Нэмэгдэл хэсгийн ногоон сумаар явахдаа бусад чигээс явж буй тээврийн хэрэгсэл, эргэж орох замыг хөндлөн гарч буй явган зорчигчид зам тавина.';

/** The usual light junction with a zebra across the east road, just past the turn. */
const ZEBRA_EAST: Tile[] = plus(2, { control: 'light' }).map((tile) =>
  tile.kind === 'road' && tile.at[0] === 1 && tile.at[1] === 2
    ? { ...tile, crosswalk: true }
    : tile,
);

export const ARROW_YIELD: SimLevel[] = [
  {
    ...BASE,
    id: '14.49',
    position: 49,
    title: 'Сумаар эргээд гарцанд зам тавих',
    task: 'Улаан гэрэл ба баруун тийш ногоон сум. Баруун дохио (E) асааж сумаар эргэ. Эргэж орсон замын гарцаар хүн гарч байна: гарцын өмнө зогсож, түүнийг өнгөрөө.',
    law: { clause: null, text: ARROW_LAW },
    tiles: ZEBRA_EAST,
    light: { ...RED_ON_ARRIVAL, arrow: 'right' },
    player: { at: [0, 0], dir: 'n', turns: ['right'] },
    walkers: [{ id: 'walker', crosswalk: 0, fromSide: 'left', triggerM: 25 }],
    rules: ['redLight', 'signal', 'yieldPedestrian'],
    flawReason: REASON.yieldWalker,
    questions: ['14.18'],
  },
  {
    ...BASE,
    id: '14.50',
    position: 50,
    title: 'Сумаар эргэхэд шар гэрэлтэй машин',
    task: 'Улаан гэрэл ба баруун тийш ногоон сум. Зүүн талаас шар тусгай гэрэлтэй ачааны машин ногоон гэрлээр ирж байна. Шар гэрэл давуу эрх өгөхгүй ч та сумаар явж байгаа тул түүнийг өнгөрөөгөөд эргэ.',
    law: {
      clause: null,
      text: `${ARROW_LAW} Шар өнгийн тусгай гэрэл давуу эрх олгодоггүй: зам тавих эсэхийг ердийн дүрмээр шийднэ.`,
    },
    tiles: plus(2, { control: 'light' }),
    light: { ...RED_ON_ARRIVAL, arrow: 'right' },
    player: { at: [0, 0], dir: 'n', turns: ['right'] },
    traffic: [comes('left', 'truck', 20, { kind: 'truck', speedKmh: 35, beacon: true })],
    rules: ['redLight', 'signal', 'yieldVehicle'],
    flawReason: REASON.yieldCar,
    questions: ['14.24'],
  },
];
