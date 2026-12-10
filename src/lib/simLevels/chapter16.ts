// Бүлэг 16 — Төмөр замын гарам нэвтрэх: галт тэрэг үргэлж давуу, гэрэл, тэмдгийг дагах.
import { GREEN_WAVE, leader, REASON } from './common';
import { column, signAt } from './tiles';
import type { CrossTile, SimLevel, Tile, TileSign, TrafficDef } from './types';

const BASE = { chapter: 16, limitKmh: 60 } as const;
const ROW = 2;

/** A road north across a railway running east–west at row 2. */
function crossing(control: CrossTile['control'], signs: TileSign[], extra: Tile[] = []): Tile[] {
  const rails: Tile[] = [-3, -2, -1, 1, 2, 3].map((col) => ({
    kind: 'road',
    at: [col, ROW],
    axis: 'ew',
    rail: true,
  }));
  const cross: CrossTile = { kind: 'cross', at: [0, ROW], control, mainAxis: 'ew' };
  return signAt([...column([0, 1, 3, 4, 5]), cross, ...rails, ...extra], [0, 1], signs);
}

const train = (from: 'e' | 'w', startAtPlayerM: number, id = 'train'): TrafficDef => ({
  id,
  kind: 'train',
  route: { at: [from === 'w' ? -3 : 3, ROW], dir: from === 'w' ? 'e' : 'w' },
  speedKmh: 45,
  startAtPlayerM,
});

export const CHAPTER_16: SimLevel[] = [
  {
    ...BASE,
    id: '16.1',
    position: 1,
    title: 'Улаан гэрэл анивчиж байна',
    task: 'Гарамын гэрэл улаан байна, галт тэрэг ирж байна. Зогсох шугамын өмнө зогсоод, галт тэрэг өнгөрч ногоон асахад яв.',
    law: {
      clause: null,
      text: 'Гарамын гэрэл улаан (анивчих) үед, хаалт буусан эсвэл бууж байхад гарамд орохыг хориглоно.',
    },
    tiles: crossing('light', [{ type: 'railBarrier', dir: 'n' }]),
    player: { at: [0, 0], dir: 'n' },
    light: { greenS: 20, offsetS: 24 },
    traffic: [train('e', 10)],
    rules: ['redLight'],
    flaw: 'runRed',
    flawReason: REASON.red,
  },
  {
    ...BASE,
    id: '16.2',
    position: 2,
    title: 'Хаалтгүй гарам',
    task: 'Хаалт, гэрэлгүй гарам. Хоёр тийшээ хараад, зүүн талаас ирж буй галт тэргийг өнгөрөөгөөд яв.',
    law: {
      clause: null,
      text: 'Хаалтгүй гарамд галт тэрэг үргэлж давуу эрхтэй: жолооч хоёр тийш харж, галт тэрэг ойртож байвал зогсож хүлээнэ.',
    },
    tiles: crossing('main', [{ type: 'railNoBarrier', dir: 'n' }]),
    player: { at: [0, 0], dir: 'n' },
    traffic: [train('w', 8)],
    rules: ['yieldVehicle'],
    flaw: 'noYield',
    flawReason: REASON.yieldCar,
  },
  {
    ...BASE,
    limitKmh: 20,
    id: '16.3',
    position: 3,
    title: 'Гарамд удаан',
    task: 'Гарамын өмнө "20" тэмдэг байна. Замын төмөр дээгүүр цагт 20 км-ээс бүү хэтрүүл.',
    law: {
      clause: null,
      text: 'Гарамд ойртохдоо хурдаа бууруулж, гарамыг зогсолтгүй, тэмдэгт заасан хурдаар нэвтэрнэ.',
    },
    tiles: signAt(
      crossing('main', [{ type: 'railNoBarrier', dir: 'n' }]).map((tile) =>
        tile.kind === 'road' && tile.at[0] === 0 && tile.at[1] <= 3
          ? { ...tile, limitKmh: 20 }
          : tile.kind === 'road' && tile.at[0] === 0
            ? { ...tile, limitKmh: 60 }
            : tile,
      ),
      [0, 0],
      [{ type: 'speed20', dir: 'n' }],
    ),
    player: { at: [0, 0], dir: 'n' },
    rules: [],
    flaw: 'speed',
    flawReason: REASON.speed(20),
  },
  {
    ...BASE,
    id: '16.4',
    position: 4,
    title: 'Хоёр дахь галт тэрэг',
    task: 'Нэг галт тэрэг өнгөрсний дараа нөгөө талаас дахиад нэг ирж байна. Хоёуланг нь өнгөрөөгөөд яв.',
    law: {
      clause: null,
      text: 'Нэг галт тэрэг өнгөрсөн ч өөр зам дээгүүр нөгөө нь ирж болно: гарам бүрэн чөлөөтэй болсныг харсны дараа явна.',
    },
    tiles: crossing('main', [{ type: 'railNoBarrier', dir: 'n' }]),
    player: { at: [0, 0], dir: 'n' },
    traffic: [train('e', 5, 'first'), train('w', 40, 'second')],
    rules: ['yieldVehicle'],
    flaw: 'noYield',
    flawReason: REASON.yieldCar,
  },
  {
    ...BASE,
    id: '16.5',
    position: 5,
    title: 'Гарам дээр зай',
    task: 'Урд машин гарамыг удаан нэвтэрч байна. Төмөр зам дээр гацахгүйн тулд зайгаа барь.',
    law: {
      clause: null,
      text: 'Гарамын цаана зогсох зай байхгүй бол гарамд орохгүй. Урд машинтайгаа ойртож гарам дээр гацаж болохгүй.',
    },
    tiles: crossing('light', [{ type: 'railBarrier', dir: 'n' }], column([6, 7])),
    player: { at: [0, 0], dir: 'n' },
    light: GREEN_WAVE,
    traffic: [leader('car', 25)],
    rules: ['followDistance', 'redLight'],
    flaw: 'tailgate',
    flawReason: REASON.distance,
  },
];
