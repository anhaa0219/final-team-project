// Бүлэг 19 — Тууш замын хөдөлгөөн: олон эгнээтэй хурдны зам дээр байрлал, зай, хурд, гарах.
import { leader, REASON } from './common';
import { column, plus, signAt } from './tiles';
import type { SimLevel, TileSign } from './types';

const BASE = { chapter: 19, limitKmh: 70 } as const;
const ROAD = { lanes: 2, limitKmh: 70 } as const;
const rows = (count: number) => Array.from({ length: count }, (_, i) => i);
const MOTORWAY: TileSign = { type: 'motorway', dir: 'n' }; // 5.1 «Тууш зам» where the road starts

export const CHAPTER_19: SimLevel[] = [
  {
    ...BASE,
    id: '19.1',
    position: 1,
    title: 'Тууш замын хурд',
    task: 'Тууш замаар явж байна. Тэмдэгт заасан цагт 70 км-ээс бүү хэтрүүл.',
    law: {
      clause: null,
      text: 'Тууш замд тэмдгээр тогтоосон хурдны хязгаарыг баримтална. Хурд ихсэх тусам зогсох зай урт болно.',
    },
    tiles: column(rows(9), ROAD).map((tile, i) =>
      i === 0 ? { ...tile, signs: [MOTORWAY, { type: 'speed70', dir: 'n' }] } : tile,
    ),
    player: { at: [0, 0], dir: 'n' },
    rules: [],
    flaw: 'speed',
    flawReason: REASON.speed(70),
  },
  {
    ...BASE,
    id: '19.2',
    position: 2,
    title: 'Баруун эгнээгээр',
    task: 'Тууш замын зүүн эгнээ зөвхөн гүйцэж түрүүлэхэд. Баруун дохио (E) асааж баруун эгнээнд шилж, тэндээ яв.',
    law: {
      clause: null,
      text: 'Олон эгнээтэй замд баруун эгнээ чөлөөтэй бол түүгээр явна. Зүүн эгнээг гүйцэж түрүүлэх, эргэхэд ашиглана.',
    },
    tiles: signAt(column(rows(8), ROAD), [0, 0], [MOTORWAY]),
    player: { at: [0, 0], dir: 'n', lane: 1, laneChange: { afterM: 8, lane: 0 } },
    rules: ['rightLane', 'signal'],
    flaw: 'wrongLane',
    flawReason: REASON.rightLane,
    questions: ['10.38', '19.7'],
  },
  {
    ...BASE,
    id: '19.3',
    position: 3,
    title: 'Өндөр хурдад зай',
    task: 'Урд машин тууш замаар явж байна. Хурд их үед зай их хэрэгтэй: дор хаяж 1 секундийн зай барь.',
    law: {
      clause: null,
      text: 'Урд явж буй тээврийн хэрэгслээс түүнийг гэнэт зогсоход мөргөлдөхгүй байх зай барина. Хурд нэмэгдэхэд зай мөн нэмэгдэнэ.',
    },
    tiles: signAt(column(rows(12), ROAD), [0, 0], [MOTORWAY]),
    player: { at: [0, 0], dir: 'n' },
    traffic: [leader('car', 30)],
    rules: ['followDistance'],
    flaw: 'tailgate',
    flawReason: REASON.distance,
  },
  {
    ...BASE,
    id: '19.4',
    position: 4,
    title: 'Удаан машиныг тойрох',
    task: 'Баруун эгнээнд ачааны машин удаан явж байна. Зүүн дохио (Q) асааж зүүн эгнээ рүү шилжиж түүнийг гүйц.',
    law: {
      clause: null,
      text: 'Тууш замд эгнээ солихын өмнө толиор хойш харж, дохио өгнө.',
    },
    tiles: signAt(column(rows(9), ROAD), [0, 0], [MOTORWAY]),
    player: { at: [0, 0], dir: 'n', lane: 0, laneChange: { afterM: 25, lane: 1 } },
    traffic: [leader('truck', 30, 0)],
    rules: ['signal'],
    flaw: 'noSignal',
    flawReason: REASON.signal,
  },
  {
    ...BASE,
    id: '19.5',
    position: 5,
    title: 'Тууш замаас гарах',
    task: 'Тууш замаас баруун тийш гарна. Баруун дохио (E) асааж баруун эгнээнд урьдчилан шилж, уулзвараас баруун тийш эргэ.',
    law: {
      clause: null,
      text: 'Замаас гарах, эргэхийн өмнө тухайн чиглэлийн захын эгнээнд урьдчилан байрлана.',
    },
    tiles: signAt(plus(4, { control: 'none' }, ROAD), [0, 0], [MOTORWAY]),
    limitKmh: 60,
    player: {
      at: [0, 0],
      dir: 'n',
      lane: 1,
      laneChange: { afterM: 30, lane: 0 },
      turns: ['right'],
    },
    rules: ['laneForTurn', 'signal'],
    flaw: 'wrongLane',
    flawReason: REASON.turnLane,
  },
  {
    ...BASE,
    id: '19.6',
    position: 6,
    title: 'Тууш замд буцаж эргэхгүй',
    task: 'Тууш замд буцаж эргэх, ухрахыг хориглоно. Буцах шаардлагатай байсан ч замын төгсгөл хүртэл чигээрээ яв.',
    law: {
      clause: null,
      text: 'Тууш замд буцаж эргэх, ухрах, тусгаарлах зурвасын завсараар эргэхийг бүх тээврийн хэрэгсэлд хориглоно.',
    },
    tiles: signAt(column(rows(8), ROAD), [0, 0], [MOTORWAY]),
    player: { at: [0, 0], dir: 'n' },
    noUTurnM: [[10, 310]],
    rules: [],
    flaw: 'badUTurn',
    flawReason: REASON.uTurn,
    questions: ['19.5', '19.6'],
  },
];
