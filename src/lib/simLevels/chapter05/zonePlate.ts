// Бүлэг 5 — хавтантай хориглох тэмдэг: "↑800м↑" хавтан тэмдгийн үйлчлэх бүсийг 800 м болгоно,
// бүс эхний уулзвараар дуусахгүй.
import { leader, REASON } from '../common';
import { column, signAt } from '../tiles';
import type { SimLevel, Tile } from '../types';

const ROWS = Array.from({ length: 28 }, (_, row) => row);
const JUNCTION_ROW = 10;

/** A long road north with a plain crossroads half way along the no-overtaking zone. */
const LONG_ROAD: Tile[] = [
  ...column(ROWS.filter((row) => row !== JUNCTION_ROW)),
  { kind: 'cross', at: [0, JUNCTION_ROW], control: 'none' },
  { kind: 'road', at: [-1, JUNCTION_ROW], axis: 'ew' },
  { kind: 'road', at: [1, JUNCTION_ROW], axis: 'ew' },
];

export const ZONE_PLATE: SimLevel[] = [
  {
    id: '5.37',
    chapter: 5,
    position: 37,
    limitKmh: 60,
    title: '800 м-ийн хавтантай тэмдэг',
    task: '"Гүйцэж түрүүлэхийг хориглоно" тэмдгийн доор "↑800м↑" хавтан байна: тэмдгээс хойш 800 м гүйцэхгүй. Уулзвар өнгөрсөн ч бүс дуусахгүй. 800 м өнгөрсний дараа ачааны машиныг эсрэг эгнээгээр гүйц.',
    law: {
      clause: null,
      text: 'Тэмдгийн доорх сумтай зайн хавтан тэмдгийн үйлчлэх бүсийн уртыг заана: "↑800м↑" бол тэмдгээс цааш 800 м. Ийм хавтантай тэмдгийн бүс эхний уулзвараар дуусахгүй.',
    },
    tiles: signAt(LONG_ROAD, [0, 1], [{ type: 'noOvertake', dir: 'n', below: 'plateZone800' }]),
    player: { at: [0, 0], dir: 'n' },
    traffic: [leader('truck', 35)],
    // The flawed ghost overtakes in the first banned stretch listed: just past the junction.
    passing: [
      { fromM: 446, toM: 838, allowed: false },
      { fromM: 44, toM: 394, allowed: false },
      { fromM: 850, toM: 1100, allowed: true },
    ],
    rules: [],
    flaw: 'badOvertake',
    flawReason: REASON.pass,
    questions: ['5.103'],
  },
];
