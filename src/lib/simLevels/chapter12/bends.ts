// Бүлэг 12 — тойруу ба өгсүүр дээр гүйцэх: хаана болох, хаана болохгүй.
import { leader, REASON } from '../common';
import { column, sBend, signAt, withRows } from '../tiles';
import type { SimLevel } from '../types';

const BASE = { chapter: 12, limitKmh: 60 } as const;
const ROWS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export const BENDS: SimLevel[] = [
  {
    ...BASE,
    id: '12.15',
    position: 15,
    title: 'Өгсүүрийн оройд гүйцэхгүй',
    task: '"Гүйцэж түрүүлэхийг хориглоно" тэмдэг, урд нь эгц өгсүүр. Урд дугуйчин удаан явна: тэмдэг хоёр дугуйтыг гүйцэхийг хориглохгүй. Өгсүүрийн оройд хүрэхээс өмнө гүйцэж дуусгаад эгнээндээ буц — оройд гүйцэж эхэлж болохгүй.',
    law: {
      clause: null,
      text: 'Өгсүүрийн төгсгөл (орой), тойруу зэрэг хараа хязгаарлагдмал газарт гүйцэж түрүүлэхийг хориглоно: өөдөөс ирэх машин харагдахгүй. «Гүйцэж түрүүлэхийг хориглоно» тэмдэг хажуугийн тэрэггүй мотоцикл, дугуйг гүйцэхийг хориглохгүй.',
    },
    tiles: signAt(
      withRows(withRows(column(ROWS), [3, 4, 5, 6], { slope: 'n' }), [7, 8, 9], { slope: 's' }),
      [0, 1],
      [{ type: 'noOvertake', dir: 'n' }],
    ),
    player: { at: [0, 0], dir: 'n' },
    traffic: [leader('bike', 20)],
    passing: [
      { fromM: 40, toM: 215, allowed: true },
      { fromM: 230, toM: 330, allowed: false },
    ],
    rules: [],
    flaw: 'badOvertake',
    flawReason: REASON.pass,
    questions: ['12.17', '12.18', '12.19'],
  },
  {
    ...BASE,
    id: '12.16',
    position: 16,
    title: 'Тойруу хэсэгт гүйцэхгүй',
    task: 'Суурин газрын хараа хязгаарлагдмал тойруу хэсэгт гүйцэж түрүүлэхийг хориглоно. Ачааны машины араас тойруунуудыг өнгөрөөд, шулуун хэсэгт гарсны дараа гүйц.',
    law: {
      clause: null,
      text: 'Хараа хязгаарлагдмал тойруу, өгсүүрийн төгсгөл зэрэг газарт гүйцэж түрүүлэхийг хориглоно. Суурин газарт ч энэ хориг үйлчилнэ.',
    },
    tiles: sBend(3, 5),
    player: { at: [0, 0], dir: 'n', turns: ['right', 'left'] },
    traffic: [
      {
        id: 'lead',
        kind: 'truck',
        route: { at: [0, 1], dir: 'n', turns: ['right', 'left'] },
        speedKmh: 25,
      },
    ],
    passing: [
      { fromM: 90, toM: 240, allowed: false },
      { fromM: 280, toM: 420, allowed: true },
    ],
    rules: [],
    flaw: 'badOvertake',
    flawReason: REASON.pass,
    questions: ['12.20'],
  },
];
