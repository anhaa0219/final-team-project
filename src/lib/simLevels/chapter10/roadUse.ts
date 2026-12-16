// Бүлэг 10 — зорчих хэсгийн аль хэсгээр явах: хөвөө, дугуйн эгнээ, чиглэлийн тээврийн эгнээ.
import { REASON } from '../common';
import { column, plus, signAt, withRows } from '../tiles';
import type { SimLevel, Tile } from '../types';

const BASE = { chapter: 10, limitKmh: 60 } as const;
const BUS_LAW =
  'Чиглэлийн тээврийн тусгай эгнээгээр бусад тээврийн хэрэгсэл явахыг хориглоно. Тусгай эгнээ тасархай шугамаар тусгаарлагдсан хэсэгт түүнийг хөндлөн гарч баруун тийш эргэж болно.';

/** Every road tile of the player's column gets `extra` (the junction itself stays as it is). */
const alongColumn = (tiles: Tile[], extra: object): Tile[] =>
  tiles.map((tile) => (tile.kind === 'road' && tile.axis === 'ns' ? { ...tile, ...extra } : tile));

export const ROAD_USE: SimLevel[] = [
  {
    ...BASE,
    id: '10.16',
    position: 16,
    title: 'Хөвөөгөөр явахгүй',
    task: 'Замын хажууд хөвөө бий. Хөвөөгөөр явж, түүнээс эргэж болохгүй: зорчих хэсгийн баруун эгнээнээс баруун дохио (E) асааж уулзварт баруун тийш эргэ.',
    law: {
      clause: null,
      text: 'Хөвөөгөөр тээврийн хэрэгсэл явахыг хориглоно. Хөвөөнд зөвхөн зогсох, зогсолтоос хөдлөхдөө орно.',
    },
    tiles: alongColumn(plus(3, { control: 'none' }), { side: 'shoulder' }),
    player: { at: [0, 0], dir: 'n', turns: ['right'] },
    flawRoute: { lane: -1 },
    rules: ['shoulder', 'signal'],
    flaw: 'wrongLane',
    flawReason: REASON.shoulder,
    questions: ['10.62', '10.63', '10.64'],
  },
  {
    ...BASE,
    id: '10.17',
    position: 17,
    title: 'Дугуйн эгнээ дугуйчных',
    task: 'Замын баруун захад дугуйн эгнээ бий: түүгээр машинаар явж, байр эзэлж болохгүй. Зорчих хэсгээр явж, уулзварт дугуйн эгнээг хөндлөн гарч баруун тийш эргэ (E).',
    law: {
      clause: null,
      text: 'Дугуйн эгнээгээр механикжсан тээврийн хэрэгсэл явах, түүн дээр байр эзлэхийг хориглоно. Баруун тийш эргэхдээ дугуйн эгнээг хөндлөн гарч болно.',
    },
    tiles: alongColumn(plus(3, { control: 'none' }), { side: 'bike' }),
    player: { at: [0, 0], dir: 'n', turns: ['right'] },
    flawRoute: { lane: -1 },
    rules: ['bikeLane', 'signal'],
    flaw: 'wrongLane',
    flawReason: REASON.bikeLane,
    questions: ['10.65', '10.66', '10.67'],
  },
  {
    ...BASE,
    id: '10.18',
    position: 18,
    title: 'Чиглэлийн тээврийн эгнээ',
    task: 'Хамгийн баруун эгнээ нь автобусны тусгай эгнээ. Хөдөлгөөн бага ч түүгээр бүү яв: баруун талаас хоёр дахь эгнээгээр яв.',
    law: { clause: null, text: BUS_LAW },
    tiles: signAt(
      column([0, 1, 2, 3, 4, 5, 6], { lanes: 3, busLane: 'solid' }),
      [0, 1],
      [{ type: 'busLane', dir: 'n' }],
    ),
    player: { at: [0, 0], dir: 'n', lane: 1 },
    flawRoute: { lane: 0 },
    traffic: [{ id: 'bus', kind: 'bus', route: { at: [0, 1], dir: 'n', lane: 0 }, speedKmh: 40 }],
    rules: ['busLane', 'rightLane'],
    flaw: 'wrongLane',
    flawReason: REASON.busLane,
    questions: ['10.56', '10.25', '10.55', '10.72'],
  },
  {
    ...BASE,
    id: '10.19',
    position: 19,
    title: 'Тасархай хэсгээр тусгай эгнээнд орж эргэх',
    task: 'Уулзварын өмнө тусгай эгнээг тасархай шугамаар тусгаарласан. Баруун тийш эргэхийн тулд баруун дохио (E) асааж тасархай хэсэгт тусгай эгнээ рүү ор, тэндээсээ эргэ.',
    law: { clause: null, text: BUS_LAW },
    tiles: withRows(
      alongColumn(plus(3, { control: 'none' }, { lanes: 2 }), { busLane: 'solid' }),
      [2],
      { busLane: 'dashed' },
    ),
    player: {
      at: [0, 0],
      dir: 'n',
      lane: 1,
      laneChange: { afterM: 88, lane: 0 },
      turns: ['right'],
    },
    rules: ['busLane', 'laneForTurn', 'signal'],
    flaw: 'wrongLane',
    flawReason: REASON.turnLane,
    questions: ['10.57'],
  },
];
