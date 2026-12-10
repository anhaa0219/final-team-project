// Бүлэг 6 — Замын тэмдэглэл: төв шугам, эгнээний сум, зогсох шугам, зебра, эгнээний шугам.
import { GREEN_WAVE, oncoming, REASON, RED_ON_ARRIVAL } from './common';
import { column, plus, signAt, withRows } from './tiles';
import type { SimLevel } from './types';

const BASE = { chapter: 6, limitKmh: 60 } as const;

export const CHAPTER_6: SimLevel[] = [
  {
    ...BASE,
    id: '6.1',
    position: 1,
    title: 'Төв шугам',
    task: 'Замын голын шугам хоёр урсгалыг тусгаарлана. Шугамын баруун талаар яв: эсрэгээс машинууд ойр ойрхон ирнэ.',
    law: {
      clause: null,
      text: 'Хөдөлгөөний эсрэг урсгалыг тусгаарласан тэмдэглэлийн шугамын зүүн талд гарахыг хориглоно (тасархай шугамыг зөвхөн гүйцэх, тойрохдоо давна).',
    },
    tiles: column([0, 1, 2, 3, 4, 5, 6]),
    player: { at: [0, 0], dir: 'n' },
    traffic: oncoming(6, 4, 4),
    rules: [],
    flaw: 'oncomingLane',
    flawReason: REASON.oncoming,
  },
  {
    ...BASE,
    id: '6.2',
    position: 2,
    title: 'Эгнээний сум',
    task: 'Та зүүн эгнээнд байна. Замын сум: баруун эгнээнээс баруун тийш эргэнэ. Баруун дохио (E) асааж баруун эгнээнд шилжээд, ногоон гэрлээр баруун тийш эргэ.',
    law: {
      clause: null,
      text: 'Эгнээн дээрх сум тухайн эгнээнээс явах чиглэлийг заана. Баруун тийш эргэхийн өмнө хамгийн баруун эгнээнд байрлана.',
    },
    tiles: plus(2, { control: 'light' }, { lanes: 2 }),
    player: {
      at: [0, 0],
      dir: 'n',
      lane: 1,
      laneChange: { afterM: 15, lane: 0 },
      turns: ['right'],
    },
    light: GREEN_WAVE,
    rules: ['laneForTurn', 'signal', 'redLight'],
    flaw: 'wrongLane',
    flawReason: REASON.turnLane,
  },
  {
    ...BASE,
    id: '6.3',
    position: 3,
    title: 'Зогсох шугам',
    task: 'Уулзварын өмнөх хөндлөн цагаан шугам бол зогсох шугам. Улаан гэрэлд шугамаа давалгүй зогсоод, ногоон гэрлээр шулуун яв.',
    law: {
      clause: null,
      text: 'Зогсох шугам — гэрлэн дохио, "Зогс" тэмдэг хориглох үед тээврийн хэрэгсэл зогсох газрыг заана.',
    },
    tiles: plus(2, { control: 'light', crosswalks: true }),
    player: { at: [0, 0], dir: 'n' },
    light: RED_ON_ARRIVAL,
    rules: ['redLight'],
    flaw: 'runRed',
    flawReason: REASON.red,
  },
  {
    ...BASE,
    id: '6.4',
    position: 4,
    title: 'Зебра',
    task: 'Хоёр эгнээтэй замд зебра (явган хүний гарц) байна. Гарцаар гарч буй хүнд зам тавь.',
    law: {
      clause: null,
      text: 'Цагаан, өргөн судал (зебра) зохицуулагчгүй явган хүний гарцыг заана. Гарцаар гарч буй явган зорчигчид зам тавина.',
    },
    tiles: signAt(
      withRows(column([0, 1, 2, 3, 4, 5], { lanes: 2 }), [3], { crosswalk: true }),
      [0, 2],
      [{ type: 'pedWarn', dir: 'n' }],
    ),
    player: { at: [0, 0], dir: 'n' },
    walkers: [{ id: 'walker', crosswalk: 0, fromSide: 'right', triggerM: 40 }],
    rules: ['yieldPedestrian'],
    flaw: 'noYield',
    flawReason: REASON.yieldWalker,
  },
  {
    ...BASE,
    id: '6.5',
    position: 5,
    title: 'Эгнээний шугам',
    task: 'Баруун эгнээнд ачааны машин эвдэрч зогсчээ. Эгнээг тусгаарласан тасархай шугамыг зүүн дохио (Q) асааж давж, зүүн эгнээгээр тойр.',
    law: {
      clause: null,
      text: 'Нэг чиглэлийн эгнээг тусгаарласан тасархай шугамыг давж эгнээ сольж болно. Эгнээ солихоос өмнө дохио өгнө.',
    },
    tiles: column([0, 1, 2, 3, 4, 5, 6], { lanes: 2 }),
    player: { at: [0, 0], dir: 'n', lane: 0, laneChange: { afterM: 20, lane: 1 } },
    traffic: [
      {
        id: 'truck',
        kind: 'truck',
        route: { at: [0, 2], dir: 'n', lane: 0 },
        speedKmh: 20,
        stopAtM: 25,
      },
    ],
    rules: ['signal'],
    flaw: 'noSignal',
    flawReason: REASON.signal,
  },
];
