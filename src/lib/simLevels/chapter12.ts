// Бүлэг 12 — Гүйцэж түрүүлэх ба гүйцэх: хаана болох, хаана болохгүй, зайгаа хэрхэн барих.
import { leader, oncoming, REASON } from './common';
import { column, plus, signAt, withRows } from './tiles';
import type { SimLevel } from './types';

const BASE = { chapter: 12, limitKmh: 60 } as const;

export const CHAPTER_12: SimLevel[] = [
  {
    ...BASE,
    id: '12.1',
    position: 1,
    title: 'Удаан ачааны машиныг гүйцэх',
    task: 'Баруун эгнээнд ачааны машин удаан явж байна. Зүүн дохио (Q) асааж, зүүн эгнээнд шилжээд түүнийг гүйц.',
    law: {
      clause: null,
      text: 'Гүйцэж түрүүлэхийн өмнө явах эгнээ чөлөөтэй эсэхийг шалгаж, зүүн тийш дохио өгнө.',
    },
    tiles: column([0, 1, 2, 3, 4, 5, 6, 7], { lanes: 2 }),
    player: { at: [0, 0], dir: 'n', lane: 0, laneChange: { afterM: 20, lane: 1 } },
    traffic: [leader('truck', 25, 0)],
    rules: ['signal'],
    flaw: 'noSignal',
    flawReason: REASON.signal,
  },
  {
    ...BASE,
    id: '12.2',
    position: 2,
    title: '"Гүйцэж түрүүлэхийг хориглоно"',
    task: 'Тэмдэг гүйцэж түрүүлэхийг хориглож байна, эсрэгээс машинууд ирнэ. Удаан ачааны машины араас өөрийн эгнээгээр, зайгаа барьж яв.',
    law: {
      clause: null,
      text: '"Гүйцэж түрүүлэхийг хориглоно" тэмдгийн бүсэд удаан явж буй тээврийн хэрэгслийг гүйцэж түрүүлэхийг хориглоно.',
    },
    tiles: signAt(column([0, 1, 2, 3, 4, 5, 6, 7]), [0, 0], [{ type: 'noOvertake', dir: 'n' }]),
    player: { at: [0, 0], dir: 'n' },
    traffic: [leader('truck', 30), ...oncoming(7, 3, 5)],
    rules: ['followDistance'],
    flaw: 'oncomingLane',
    flawReason: REASON.oncoming,
  },
  {
    ...BASE,
    id: '12.3',
    position: 3,
    title: 'Гарцын өмнө гүйцэхгүй',
    task: 'Зүүн эгнээний машин гарцын өмнө зогсож байна. Түүнийг гүйцэлгүй зогсоод, гарцаар гарч буй хүнийг өнгөрөө.',
    law: {
      clause: null,
      text: 'Явган хүний гарц дээр болон түүнээс өмнө гүйцэж түрүүлэхийг хориглоно. Гарцын өмнө зогссон машины хажуугаар зогсолгүй өнгөрөхгүй.',
    },
    tiles: signAt(
      withRows(column([0, 1, 2, 3, 4, 5], { lanes: 2 }), [3], { crosswalk: true }),
      [0, 2],
      [{ type: 'pedWarn', dir: 'n' }],
    ),
    player: { at: [0, 0], dir: 'n' },
    traffic: [
      {
        id: 'stopped',
        kind: 'car',
        route: { at: [0, 1], dir: 'n', lane: 1 },
        speedKmh: 30,
        stopAtM: 96,
      },
    ],
    walkers: [{ id: 'walker', crosswalk: 0, fromSide: 'left', triggerM: 60 }],
    rules: ['yieldPedestrian'],
    flaw: 'noYield',
    flawReason: REASON.yieldWalker,
  },
  {
    ...BASE,
    id: '12.4',
    position: 4,
    title: 'Уулзварт гүйцэхгүй',
    task: 'Урд чинь удаан машин уулзвар руу ойртож байна. Уулзварт гүйцэж түрүүлэхгүй: араас нь зайгаа барьж яв.',
    law: {
      clause: null,
      text: 'Тэнцүү замын уулзварт гүйцэж түрүүлэхийг хориглоно. Удаан машины араас явахдаа аюулгүй зай барина.',
    },
    tiles: signAt(plus(3, { control: 'none' }), [0, 2], [{ type: 'crossroads', dir: 'n' }]),
    player: { at: [0, 0], dir: 'n' },
    traffic: [leader('car', 25)],
    rules: ['followDistance'],
    flaw: 'tailgate',
    flawReason: REASON.distance,
  },
  {
    ...BASE,
    id: '12.5',
    position: 5,
    title: 'Гүйцээд буцаж орох',
    task: 'Та зүүн эгнээгээр удаан автобусыг гүйцэж байна. Түүнийг бүрэн өнгөрсний дараа баруун дохио (E) асааж баруун эгнээндээ буц.',
    law: {
      clause: null,
      text: 'Гүйцэж түрүүлсний дараа гүйцэгдсэн тээврийн хэрэгсэлд саад болохгүйгээр урьд явж байсан эгнээндээ дохио өгч буцна.',
    },
    tiles: column([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], { lanes: 2 }),
    player: { at: [0, 0], dir: 'n', lane: 1, laneChange: { afterM: 150, lane: 0 } },
    traffic: [leader('bus', 20, 0)],
    rules: ['signal'],
    flaw: 'noSignal',
    flawReason: REASON.signal,
  },
];
