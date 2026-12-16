// Бүлэг 3 — Жолоочийн үүрэг: хурд, гэрэл, цагдаа, дохио, явган хүн — жолоочийн өдөр тутмын үүрэг.
import { convoy } from './actors';
import { REASON, RED_ON_ARRIVAL } from './common';
import { column, plus, signAt, withRows } from './tiles';
import type { SimLevel } from './types';

const BASE = { chapter: 3, limitKmh: 60 } as const;
const NEAR_M = 70;

export const CHAPTER_3: SimLevel[] = [
  {
    ...BASE,
    limitKmh: 50,
    id: '3.1',
    position: 1,
    title: 'Тэмдэгт захирагдах',
    task: '"50" тэмдгийн дараа цагт 50 км-ээс бүү хэтрүүл. Жолооч тэмдгийн шаардлагыг биелүүлэх үүрэгтэй.',
    law: {
      clause: null,
      text: 'Жолооч замын тэмдэг, тэмдэглэл, гэрлэн дохио, зохицуулагчийн шаардлагыг биелүүлэх үүрэгтэй.',
    },
    tiles: signAt(
      withRows(column([0, 1, 2, 3, 4, 5, 6], { limitKmh: 60 }), [2, 3, 4, 5, 6], { limitKmh: 50 }),
      [0, 2],
      [{ type: 'speed50', dir: 'n' }],
    ),
    player: { at: [0, 0], dir: 'n' },
    rules: [],
    flaw: 'speed',
    flawReason: REASON.speed(50),
  },
  {
    ...BASE,
    id: '3.2',
    position: 2,
    title: 'Цагдаагийн шаардлага',
    task: 'Уулзварт замын цагдаа зогсож, цээжээрээ тан руу харж байна: зогсох шугамын өмнө зогс. Тэр хажуу талаа харуулахад шулуун яв.',
    law: {
      clause: null,
      text: 'Жолооч цагдаагийн албан хаагчийн зогсоох, явуулах дохиог биелүүлэх үүрэгтэй. Зохицуулагчийн дохио гэрлэн дохионоос давуу.',
    },
    tiles: plus(2, {
      control: 'officer',
      officer: [
        { pose: 'sides', facing: 's', untilPlayerM: NEAR_M },
        { pose: 'sides', facing: 's', seconds: 6 },
        { pose: 'sides', facing: 'w' },
      ],
    }),
    player: { at: [0, 0], dir: 'n' },
    rules: ['officerSignal'],
    flaw: 'ignoreOfficer',
    flawReason: REASON.officer,
  },
  {
    ...BASE,
    id: '3.3',
    position: 3,
    title: 'Улаан гэрэлд зогсох',
    task: 'Уулзварт улаан гэрэл асаж байна. Зогсох шугамын өмнө зогсоод, ногоон гэрлээр баруун тийш эргэ (E).',
    law: {
      clause: null,
      text: 'Улаан гэрэл хөдөлгөөнийг хориглоно. Жолооч зогсох шугамын өмнө зогсож, ногоон гэрлийг хүлээнэ.',
    },
    tiles: plus(2, { control: 'light' }),
    player: { at: [0, 0], dir: 'n', turns: ['right'] },
    light: RED_ON_ARRIVAL,
    rules: ['redLight', 'signal'],
    flaw: 'runRed',
    flawReason: REASON.red,
    questions: ['7.9'],
  },
  {
    ...BASE,
    id: '3.4',
    position: 4,
    title: 'Санаагаа мэдэгдэх',
    task: 'Тэнцүү замын уулзвараас баруун тийш эргэнэ. Эргэхээс өмнө баруун дохио (E) асааж, бусдад санаагаа мэдэгд.',
    law: {
      clause: null,
      text: 'Жолооч хөдөлгөөн эхлэх, эгнээ солих, эргэхээс өмнө чиглэл заагч гэрлээр урьдчилан дохио өгөх үүрэгтэй.',
    },
    tiles: plus(2, { control: 'none' }),
    player: { at: [0, 0], dir: 'n', turns: ['right'] },
    rules: ['signal'],
    flaw: 'noSignal',
    flawReason: REASON.signal,
  },
  {
    ...BASE,
    id: '3.5',
    position: 5,
    title: 'Явган хүнийг хамгаалах',
    task: 'Гарцаар хүн замын баруун талаас гарч байна. Зогсоод, хүн бүрэн гарсны дараа яв.',
    law: {
      clause: null,
      text: 'Жолооч явган зорчигчийн амь нас, эрүүл мэндэд аюул учруулахгүй байх үүрэгтэй: гарцаар гарч буй хүнд зам тавина.',
    },
    tiles: signAt(
      withRows(column([0, 1, 2, 3, 4, 5]), [3], { crosswalk: true }),
      [0, 2],
      [{ type: 'pedWarn', dir: 'n' }],
    ),
    player: { at: [0, 0], dir: 'n' },
    walkers: [
      { id: 'walker1', crosswalk: 0, fromSide: 'right', triggerM: 40 },
      { id: 'walker2', crosswalk: 0, fromSide: 'right', triggerM: 34 },
    ],
    rules: ['yieldPedestrian'],
    flaw: 'noYield',
    flawReason: REASON.yieldWalker,
  },
  {
    ...BASE,
    id: '3.6',
    position: 6,
    title: 'Гол замтай ч цувааг огтлохгүй',
    task: 'Та гол замаар явж байна. Баруун талаас цагдаагийн машин цуваа дагуулж ирж байна: цувааны дундуур нэвтэрч болохгүй, бүгд өнгөрсний дараа шулуун яв.',
    law: {
      clause: null,
      text: 'Тусгай дохиотой машинаар хамгаалуулж яваа зохион байгуулалттай цувааг дундуур нь огтлон гарах, цуваанд байр эзлэхийг хориглоно. Гол замаар явж байсан ч хамаагүй.',
    },
    tiles: plus(2, { control: 'main', mainAxis: 'ns' }, { arm: 5 }),
    player: { at: [0, 0], dir: 'n' },
    traffic: convoy('right', 5, 3),
    rules: ['yieldVehicle'],
    flaw: 'noYield',
    flawReason: REASON.yieldCar,
    questions: ['3.28'],
  },
];
