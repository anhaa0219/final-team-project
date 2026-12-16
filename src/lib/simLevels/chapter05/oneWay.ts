// Бүлэг 5 — нэг чигийн хөдөлгөөнтэй зам: түүн рүү эсрэг орохгүй, зүүн захаар түр зогсож болно.
import { comes } from '../actors';
import { REASON } from '../common';
import { column, plus, signAt, withCrossRoad, withRows } from '../tiles';
import type { SimLevel } from '../types';

const BASE = { chapter: 5, limitKmh: 60 } as const;
const EXIT_LAW =
  '"Нэг чигийн зам руу гарах" тэмдэг хөндлөн замын хөдөлгөөний чигийг заана: түүний эсрэг эргэхийг хориглоно. Чигээрээ, хөдөлгөөний дагуу эргэж болно.';

export const ONE_WAY: SimLevel[] = [
  {
    ...BASE,
    id: '5.20',
    position: 20,
    title: 'Нэг чигийн зам руу зүүн тийш',
    task: 'Хөндлөн зам зүүн тийш нэг чигтэй: баруун тийш эргэж болохгүй. Зүүн эгнээнээсээ зүүн тийш эргэ (Q) — нэг чигийн замын аль ч эгнээ рүү орж болно. Баруун талаас ирэх машинд зам тавь.',
    law: { clause: null, text: EXIT_LAW },
    tiles: withCrossRoad(plus(2, { control: 'none' }, { lanes: 2 }), { oneWay: 'w' }),
    player: { at: [0, 0], dir: 'n', lane: 1, turns: ['left'] },
    traffic: [comes('right', 'fromRight', 20)],
    rules: ['yieldVehicle', 'signal'],
    flaw: 'wrongTurn',
    flawReason: REASON.noEntry,
    questions: ['5.90', '5.91', '5.92', '9.41', '10.24'],
  },
  {
    ...BASE,
    id: '5.21',
    position: 21,
    title: 'Нэг чигийн зам руу баруун тийш',
    task: 'Хөндлөн зам баруун тийш нэг чигтэй: баруун тийш эргэх, чигээрээ явахыг зөвшөөрнө, зүүн тийш эргэхийг хориглоно. Баруун дохио (E) асааж баруун тийш эргэ.',
    law: { clause: null, text: EXIT_LAW },
    tiles: withCrossRoad(plus(2, { control: 'none' }), { oneWay: 'e' }),
    player: { at: [0, 0], dir: 'n', turns: ['right'] },
    rules: ['signal'],
    flaw: 'wrongTurn',
    flawReason: REASON.noEntry,
    questions: ['5.89'],
  },
  {
    ...BASE,
    id: '5.22',
    position: 22,
    title: 'Нэг чигийн замаас баруун тийш',
    task: 'Та нэг чигийн замаар явж байна. Уулзварт баруун тийш эргэж болно: баруун эгнээнээс баруун дохио (E) асааж эргэ.',
    law: {
      clause: null,
      text: 'Нэг чигийн хөдөлгөөнтэй замаас тэмдэг хориглоогүй бол баруун тийш эргэж болно. Эргэхийн өмнө баруун захын эгнээнд байрлаж, дохио өгнө.',
    },
    tiles: withRows(plus(2, { control: 'none' }), [0, 1, 3, 4], { oneWay: 'n' }),
    player: { at: [0, 0], dir: 'n', turns: ['right'] },
    rules: ['signal', 'laneForTurn'],
    flaw: 'noSignal',
    flawReason: REASON.signal,
    questions: ['5.86'],
  },
  {
    ...BASE,
    id: '5.23',
    position: 23,
    title: 'Нэг чигийн зам дууссаны дараа буцаж эргэх',
    task: 'Нэг чигийн зам "Нэг чигийн замын төгсгөл" тэмдгээр дуусна. Тэмдгээс өмнө буцаж эргэж болохгүй: хоёр чигийн зам эхэлсний дараа буцаж эргээд ногоон хайрцагт зогс.',
    law: {
      clause: null,
      text: 'Нэг чигийн хөдөлгөөнтэй замд буцаж эргэхийг хориглоно: эргэсэн машин урсгалын эсрэг явна. Зам хоёр чигтэй болсны дараа эргэж болно.',
    },
    tiles: withRows(column([0, 1, 2, 3, 4, 5, 6]), [0, 1, 2], { oneWay: 'n' }),
    player: { at: [0, 0], dir: 'n', uTurnAtM: 220 },
    noUTurnM: [[20, 118]],
    goal: { atM: 262 },
    rules: [],
    flaw: 'badUTurn',
    flawReason: REASON.uTurn,
    questions: ['5.88'],
  },
  {
    ...BASE,
    id: '5.24',
    position: 24,
    title: 'Нэг чигийн замын зүүн захад түр зогсох',
    task: 'Найзаа буулгана. Нэг чигийн замд зүүн захад түр зогсож болно: зүүн эгнээнд шилж. Зүүн талын "Зогсохыг хориглоно" тэмдэг зөвхөн зүүн талд үйлчилнэ — улаан хэсгийг өнгөрөөд ногоон хайрцагт зогс.',
    law: {
      clause: null,
      text: 'Суурин газарт нэг чигийн хөдөлгөөнтэй замын зүүн захад суудлын машин түр зогсож болно (3.5 т-оос дээш ачааны машинд хориотой). Зүүн талд байрласан тэмдэг тухайн талд үйлчилнэ.',
    },
    tiles: signAt(
      signAt(
        column([0, 1, 2, 3, 4, 5], { oneWay: 'n' }),
        [0, 2],
        [{ type: 'noStopping', dir: 'n', left: true }],
      ),
      [0, 3],
      [{ type: 'noStopping', dir: 'n', left: true, below: 'plateEnd' }],
    ),
    player: { at: [0, 0], dir: 'n', lane: 0, laneChange: { afterM: 20, lane: 1 } },
    goal: { atM: 175, withinM: 7, bannedM: [[84, 120]] },
    rules: ['signal'],
    flaw: 'badStop',
    flawReason: 'Зогсохыг хориглосон газар зогслоо.',
    questions: ['5.58', '5.38', '13.10', '13.11'],
  },
];
