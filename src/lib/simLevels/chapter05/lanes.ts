// Бүлэг 5 — эгнээнд хамаарах тэмдэг: эгнээний чиглэл, эгнээний дээрх хурдны хязгаар.
import { REASON } from '../common';
import { column, plus, signAt, withRows } from '../tiles';
import type { SimLevel } from '../types';

const BASE = { chapter: 5, limitKmh: 60 } as const;

export const LANE_SIGNS: SimLevel[] = [
  {
    ...BASE,
    id: '5.25',
    position: 25,
    title: 'Дунд эгнээнээс чигээрээ эсвэл зүүн тийш',
    task: 'Дунд эгнээний сум "чигээрээ ба зүүн тийш" гэж заажээ. Дунд эгнээнээсээ зүүн дохио (Q) асааж зүүн тийш эргэ — баруун тийш эргэж болохгүй.',
    law: {
      clause: null,
      text: 'Эгнээгээр явах чигийг заасан тэмдэг, сумны дагуу явна: дунд эгнээнээс "чигээрээ ба зүүн тийш" бол чигээрээ эсвэл зүүн тийш явж болно.',
    },
    tiles: plus(
      2,
      { control: 'none', arrows: { n: [['straight', 'right'], ['straight', 'left'], ['left']] } },
      { lanes: 3 },
    ),
    player: { at: [0, 0], dir: 'n', lane: 1, turns: ['left'] },
    rules: ['laneArrow', 'signal'],
    flaw: 'wrongTurn',
    flawReason: REASON.wrongTurn,
    questions: ['5.93'],
  },
  {
    ...BASE,
    id: '5.26',
    position: 26,
    title: 'Эгнээний дээрх "40"',
    task: 'Баруун эгнээний дээр доошоо сумтай "40" тэмдэг: тэр эгнээнд 40 км/ц. Цагт 50 км орчим явах бол зүүн дохио (Q) асааж зүүн эгнээ рүү шилж.',
    law: {
      clause: null,
      text: 'Эгнээний дээр байрлуулсан тэмдэг зөвхөн тухайн эгнээнд үйлчилнэ. Бусад эгнээнд суурин газрын хурдны хязгаар хэвээр.',
    },
    tiles: signAt(
      withRows(column([0, 1, 2, 3, 4, 5, 6], { lanes: 2 }), [1, 2, 3, 4, 5, 6], {
        laneLimits: [40],
      }),
      [0, 1],
      [{ type: 'speed40', dir: 'n', below: 'plateDown' }],
    ),
    player: { at: [0, 0], dir: 'n', lane: 0, laneChange: { afterM: 10, lane: 1 } },
    flawRoute: { laneChange: undefined },
    rules: ['signal'],
    flaw: 'speed',
    flawReason: REASON.speed(40),
    questions: ['5.109'],
  },
];
