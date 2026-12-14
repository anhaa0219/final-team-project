// Бүлэг 8 — Анхааруулах дохио ба таних тэмдэг: эргэх, эгнээ солихын өмнө чиглэл заагчаар дохиолох.
import { GREEN_WAVE, REASON } from './common';
import { column, plus, tee } from './tiles';
import type { SimLevel } from './types';

const BASE = { chapter: 8, limitKmh: 60, rules: ['signal'], flaw: 'noSignal' } as const;
const LAW = {
  clause: null,
  text: 'Хөдөлгөөн эхлэх, эгнээ солих, эргэх, буцаж эргэх, зогсохын өмнө тухайн чиглэлийн чиглэл заагч гэрлээр урьдчилан дохио өгч, үйлдлээ дуусмагц унтраана.',
};

export const CHAPTER_8: SimLevel[] = [
  {
    ...BASE,
    rules: [...BASE.rules],
    id: '8.1',
    position: 1,
    title: 'Баруун тийш эргэх дохио',
    task: 'Уулзвараас баруун тийш эргэ. Уулзвараас өмнө баруун дохио (E) асаа.',
    law: LAW,
    tiles: plus(2, { control: 'none' }),
    player: { at: [0, 0], dir: 'n', turns: ['right'] },
    flawReason: REASON.signal,
    questions: ['8.22'],
  },
  {
    ...BASE,
    id: '8.2',
    position: 2,
    title: 'Зүүн тийш эргэх дохио',
    task: 'Гэрэлтэй уулзвараас зүүн тийш эргэ. Зүүн дохио (Q) асаагаад ногоон гэрлээр эргэ.',
    law: LAW,
    tiles: plus(2, { control: 'light' }),
    player: { at: [0, 0], dir: 'n', turns: ['left'] },
    light: GREEN_WAVE,
    rules: ['signal', 'redLight'],
    flawReason: REASON.signal,
    questions: ['8.23'],
  },
  {
    ...BASE,
    rules: [...BASE.rules],
    id: '8.3',
    position: 3,
    title: 'Зүүн эгнээ рүү',
    task: 'Хоёр эгнээтэй зам. Зүүн дохио (Q) асааж, зүүн эгнээ рүү шилж.',
    law: LAW,
    tiles: column([0, 1, 2, 3, 4, 5], { lanes: 2 }),
    player: { at: [0, 0], dir: 'n', lane: 0, laneChange: { afterM: 25, lane: 1 } },
    flawReason: REASON.signal,
  },
  {
    ...BASE,
    id: '8.4',
    position: 4,
    title: 'Баруун эгнээ рүү',
    task: 'Та зүүн эгнээнд байна. Баруун дохио (E) асааж баруун эгнээнд шилж, тэндээ яв.',
    law: LAW,
    tiles: column([0, 1, 2, 3, 4, 5], { lanes: 2 }),
    player: { at: [0, 0], dir: 'n', lane: 1, laneChange: { afterM: 8, lane: 0 } },
    rules: ['signal', 'rightLane'],
    flawReason: REASON.signal,
  },
  {
    ...BASE,
    rules: [...BASE.rules],
    id: '8.5',
    position: 5,
    title: 'Замын төгсгөлд',
    task: 'Зам Т уулзвараар төгсөнө. Зүүн дохио (Q) асааж, зүүн тийш эргэ.',
    law: LAW,
    tiles: tee(3, { control: 'none' }, 'n'),
    player: { at: [0, 0], dir: 'n', turns: ['left'] },
    flawReason: REASON.signal,
  },
];
