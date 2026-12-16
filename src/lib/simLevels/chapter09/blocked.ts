// Бүлэг 9 — хамгийн захын байрлал хаагдсан үед: баруун эгнээний буланд эвдэрсэн машин зогсвол
// зүүн эгнээнээс баруун тийш эргэж болно, бусдад саад учруулахгүй.
import { REASON } from '../common';
import { plus } from '../tiles';
import type { SimLevel, Tile } from '../types';

/** Two lanes each way, a zebra across the east road just past the turn. */
const WIDE_ZEBRA_EAST: Tile[] = plus(2, { control: 'none' }, { lanes: 2 }).map((tile) =>
  tile.kind === 'road' && tile.at[0] === 1 && tile.at[1] === 2
    ? { ...tile, crosswalk: true }
    : tile,
);

export const BLOCKED: SimLevel[] = [
  {
    id: '9.42',
    chapter: 9,
    position: 42,
    limitKmh: 60,
    title: 'Баруун эгнээ хаагдсан бол зүүнээс эргэх',
    task: 'Баруун эгнээний уулзварын буланд эвдэрсэн машин осол ослын дохиотой зогсож байна. Хамгийн баруун байрлалаас эргэх боломжгүй тул зүүн эгнээнээс баруун дохио (E) асааж баруун тийш эргэ. Эргэж орох замын гарцаар гарч буй хүнд зам тавь.',
    law: {
      clause: null,
      text: 'Саадын улмаас зорчих хэсгийн хамгийн баруун байрлалаас эргэх боломжгүй бол бусдад саад учруулахгүйгээр өөр эгнээнээс эргэж болно. Эргэж орох замыг хөндлөн гарч буй явган зорчигчид зам тавина.',
    },
    tiles: WIDE_ZEBRA_EAST,
    player: { at: [0, 0], dir: 'n', lane: 1, turns: ['right'] },
    traffic: [
      {
        id: 'broken',
        kind: 'car',
        route: { at: [0, 1], dir: 'n', lane: 0 },
        speedKmh: 20,
        stopAtM: 48,
        hazard: true,
      },
    ],
    walkers: [{ id: 'walker', crosswalk: 0, fromSide: 'left', triggerM: 25 }],
    rules: ['signal', 'yieldPedestrian'],
    flaw: 'noYield',
    flawReason: REASON.yieldWalker,
    questions: ['9.61'],
  },
];
