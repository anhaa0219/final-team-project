// Бүлэг 15 — Явган хүний гарц нэвтрэх.
import { column, plus, withRows } from './tiles';
import type { SimLevel } from './types';

const BASE = { chapter: 15, limitKmh: 60, rules: ['yieldPedestrian'], flaw: 'noYield' } as const;
const FLAW_REASON = 'Явган зорчигчид зам тавьсангүй.';

export const CHAPTER_15: SimLevel[] = [
  {
    ...BASE,
    rules: [...BASE.rules],
    id: '15.1',
    position: 1,
    title: 'Гарцанд зам тавих',
    task: 'Явган хүний гарцаар гарч буй хүнд зам тавь: зогсоод, хүн гарч дууссаны дараа яв.',
    law: {
      clause: null,
      text: 'Зохицуулагчгүй явган хүний гарцаар гарч буй явган зорчигчид зам тавьж, шаардлагатай бол зогсоно.',
    },
    tiles: withRows(column([0, 1, 2, 3, 4]), [2], { crosswalk: true }),
    player: { at: [0, 0], dir: 'n' },
    walkers: [{ id: 'walker', crosswalk: 0, fromSide: 'right', triggerM: 35 }],
    flawReason: FLAW_REASON,
    questions: ['15.3'],
  },
  {
    ...BASE,
    rules: [...BASE.rules],
    id: '15.2',
    position: 2,
    title: 'Нөгөө талаас ирж буй хүн',
    task: 'Гарцын нөгөө талаас хүн ирж байна. Таны эгнээнд хүрэхээс өмнө зогсож, түүнийг өнгөрөө.',
    law: {
      clause: null,
      text: 'Явган зорчигч гарцын нөгөө талаас ирж байсан ч таны эгнээнд хүрэх гэж байвал зам тавина.',
    },
    tiles: withRows(column([0, 1, 2, 3, 4]), [2], { crosswalk: true }),
    player: { at: [0, 0], dir: 'n' },
    walkers: [{ id: 'walker', crosswalk: 0, fromSide: 'left', triggerM: 40 }],
    flawReason: FLAW_REASON,
  },
  {
    ...BASE,
    id: '15.3',
    position: 3,
    title: 'Эргэхдээ гарцанд',
    task: 'Баруун дохио (E) асааж, ногоон гэрлээр баруун тийш эргэ. Эргэж орох замын гарцаар гарч буй хүнд зам тавь.',
    law: {
      clause: null,
      text: 'Уулзварт эргэхдээ эргэж орох замын зорчих хэсгийг хөндлөн гарч буй явган зорчигчид зам тавина.',
    },
    tiles: plus(2, { control: 'light', crosswalks: true }),
    player: { at: [0, 0], dir: 'n', turns: ['right'] },
    light: { greenS: 40, offsetS: 0 },
    walkers: [{ id: 'walker', crosswalk: 1, fromSide: 'right', triggerM: 30 }],
    rules: ['yieldPedestrian', 'signal', 'redLight'],
    flawReason: FLAW_REASON,
    questions: ['14.1'],
  },
  {
    ...BASE,
    rules: [...BASE.rules],
    id: '15.4',
    position: 4,
    title: 'Зогссон машины цаана',
    task: 'Зүүн эгнээнд машин гарцын өмнө зогсчээ. Цаана нь хүн байж магадгүй: зогсоод, гарц чөлөөтэй болсны дараа яв.',
    law: {
      clause: null,
      text: 'Явган хүний гарцын өмнө зогссон тээврийн хэрэгслийн хажуугаар өнгөрөхдөө зогсож, гарцаар хүн гарахгүй гэдэгт итгэлтэй болсны дараа явна.',
    },
    tiles: withRows(column([0, 1, 2, 3, 4, 5], { lanes: 2 }), [3], { crosswalk: true }),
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
    walkers: [{ id: 'walker', crosswalk: 0, fromSide: 'left', triggerM: 62 }],
    flawReason: FLAW_REASON,
    questions: ['15.5'],
  },
  {
    ...BASE,
    rules: [...BASE.rules],
    id: '15.5',
    position: 5,
    title: 'Хоёр талаас',
    task: 'Хоёр эгнээтэй зам, гарцаар хоёр талаас хүмүүс гарч байна. Хүн бүр таны замаас гарсны дараа яв.',
    law: {
      clause: null,
      text: 'Гарцаар хоёр талаас явган зорчигч гарч байвал бүгд таны явах хэсгийг чөлөөлөх хүртэл зам тавина.',
    },
    tiles: withRows(column([0, 1, 2, 3, 4, 5], { lanes: 2 }), [3], { crosswalk: true }),
    player: { at: [0, 0], dir: 'n' },
    walkers: [
      { id: 'left', crosswalk: 0, fromSide: 'left', triggerM: 45 },
      { id: 'right', crosswalk: 0, fromSide: 'right', triggerM: 38 },
    ],
    flawReason: FLAW_REASON,
    questions: ['15.1'],
  },
];
