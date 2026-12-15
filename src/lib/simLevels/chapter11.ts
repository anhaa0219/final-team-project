// Бүлэг 11 — Тээврийн хэрэгслийн хурд.
import { column, signAt, withRows } from './tiles';
import type { SimLevel } from './types';

const SIGN_AT_ROW: Record<number, 'speed70' | 'speed50' | 'speed40'> = {
  0: 'speed70',
  2: 'speed50',
  5: 'speed40',
};

const zone = (rows: number[], limitKmh: number, all: number[], base: number) =>
  withRows(column(all, { limitKmh: base }), rows, { limitKmh });

export const CHAPTER_11: SimLevel[] = [
  {
    id: '11.1',
    chapter: 11,
    position: 1,
    title: 'Хотод 60',
    task: 'Суурин газарт цагт 60 км-ээс хурдан бүү яв. Замын төгсгөл хүртэл жолоод.',
    law: { clause: null, text: 'Суурин газарт тээврийн хэрэгслийн хурд цагт 60 км-ээс хэтрэхгүй.' },
    limitKmh: 60,
    tiles: column([0, 1, 2, 3, 4, 5, 6]).map((tile, i) =>
      i === 0 ? { ...tile, signs: [{ type: 'speed60', dir: 'n' }] } : tile,
    ),
    player: { at: [0, 0], dir: 'n' },
    traffic: [{ id: 'oncoming', kind: 'car', route: { at: [0, 6], dir: 's' }, speedKmh: 55 }],
    rules: [],
    flaw: 'speed',
    flawReason: 'Хурд хэтрүүллээ: 60 км/ц.',
    questions: ['11.1'],
  },
  {
    id: '11.2',
    chapter: 11,
    position: 2,
    title: 'Хурдны бүс 40',
    task: '"40" тэмдгээс "Хязгаарлалтын төгсгөл" хүртэл цагт 40 км-ээс бүү хэтрүүл.',
    law: {
      clause: null,
      text: 'Хурдны хязгаарын тэмдгийн дараа тэмдэгт заасан хурдаас хэтрүүлэхгүй. Хязгаар төгсгөлийн тэмдгээр дуусна.',
    },
    limitKmh: 40,
    tiles: withRows(
      withRows(zone([3, 4, 5], 40, [0, 1, 2, 3, 4, 5, 6, 7], 60), [3], {
        signs: [{ type: 'speed40', dir: 'n' }],
      }),
      [6],
      { signs: [{ type: 'endSpeed40', dir: 'n' }] },
    ),
    player: { at: [0, 0], dir: 'n' },
    rules: [],
    flaw: 'speed',
    flawReason: 'Хурд хэтрүүллээ: 40 км/ц.',
    questions: ['6.34'],
  },
  {
    id: '11.3',
    chapter: 11,
    position: 3,
    title: 'Явган хүн олонтой газар',
    task: 'Явган хүн олонтой бүсэд цагт 20 км-ээр яв. Гарцаар гарч буй хүнд зам тавь.',
    law: {
      clause: null,
      text: 'Явган зорчигч олонтой газарт тэмдэгт заасан хурдыг баримталж, явган хүний гарцад зам тавина.',
    },
    limitKmh: 20,
    tiles: withRows(
      withRows(zone([2, 3, 4], 20, [0, 1, 2, 3, 4, 5, 6], 60), [2], {
        signs: [
          { type: 'pedWarn', dir: 'n' },
          { type: 'speed20', dir: 'n' },
        ],
      }),
      [3],
      { crosswalk: true },
    ),
    player: { at: [0, 0], dir: 'n' },
    walkers: [{ id: 'walker', crosswalk: 0, fromSide: 'right', triggerM: 25 }],
    rules: ['yieldPedestrian'],
    flaw: 'speed',
    flawReason: 'Хурд хэтрүүллээ: 20 км/ц.',
  },
  {
    id: '11.4',
    chapter: 11,
    position: 4,
    title: 'Хязгаар солигдох',
    task: 'Хурдны хязгаар 70 → 50 → 40 болж солигдоно. Тэмдэг бүрийг дага.',
    law: {
      clause: null,
      text: 'Шинэ хурдны тэмдэг өмнөх хязгаарыг сольж, тэмдгийн дараа шинэ хурдыг баримтална.',
    },
    limitKmh: 40,
    tiles: withRows(
      withRows(column([0, 1, 2, 3, 4, 5, 6, 7]), [0, 1], { limitKmh: 70 }),
      [2, 3, 4],
      {
        limitKmh: 50,
      },
    ).map((tile) => {
      const sign = SIGN_AT_ROW[tile.at[1]];
      return sign && tile.kind === 'road'
        ? { ...tile, signs: [{ type: sign, dir: 'n' as const }] }
        : tile;
    }),
    player: { at: [0, 0], dir: 'n' },
    rules: [],
    flaw: 'speed',
    flawReason: 'Хурд хэтрүүллээ: 50 км/ц.',
  },
  {
    id: '11.5',
    chapter: 11,
    position: 5,
    title: 'Өргөн чөлөөнд 70',
    task: '"70" тэмдэгтэй өргөн чөлөө: энд цагт 70 км хүртэл явж болно, түүнээс бүү хэтрүүл.',
    law: {
      clause: null,
      text: 'Суурин газарт тэмдгээр зөвшөөрсөн бол цагт 60 км-ээс дээш хурдаар явж болно. Тэмдэгт заасан хурдаас хэтрүүлэхгүй.',
    },
    limitKmh: 70,
    tiles: column([0, 1, 2, 3, 4, 5, 6, 7, 8], { lanes: 2, limitKmh: 70 }).map((tile, i) =>
      i === 0 ? { ...tile, signs: [{ type: 'speed70', dir: 'n' }] } : tile,
    ),
    player: { at: [0, 0], dir: 'n' },
    rules: [],
    flaw: 'speed',
    flawReason: 'Хурд хэтрүүллээ: 70 км/ц.',
  },
  {
    chapter: 11,
    limitKmh: 80,
    id: '11.6',
    position: 6,
    title: 'Суурин газраас гадна 80',
    task: 'Суурин газраас гадна зам. Суудлын машинаар цагт 80 км-ээс бүү хэтрүүл.',
    law: {
      clause: null,
      text: 'Суурин газрын гаднах замд суудлын автомашин цагт 80 км-ээс, тууш замд 100 км-ээс хэтрүүлэхгүй.',
    },
    tiles: signAt(column([0, 1, 2, 3, 4, 5, 6, 7]), [0, 0], [{ type: 'endTown', dir: 'n' }]),
    player: { at: [0, 0], dir: 'n' },
    rules: [],
    flaw: 'speed',
    flawReason: 'Хурд хэтрүүллээ: 80 км/ц.',
    questions: ['11.2'],
  },
  {
    chapter: 11,
    limitKmh: 100,
    id: '11.7',
    position: 7,
    title: 'Тууш замд 100',
    task: 'Тууш зам: баруун эгнээгээр, цагт 100 км-ээс бүү хэтрүүл.',
    law: {
      clause: null,
      text: 'Тууш замд суудлын автомашин цагт 100 км хүртэл хурдтай явна.',
    },
    tiles: signAt(
      column(
        Array.from({ length: 18 }, (_, row) => row),
        { lanes: 2 },
      ),
      [0, 0],
      [{ type: 'motorway', dir: 'n' }],
    ),
    player: { at: [0, 0], dir: 'n' },
    rules: [],
    flaw: 'speed',
    flawReason: 'Хурд хэтрүүллээ: 100 км/ц.',
    questions: ['11.8'],
  },
];
