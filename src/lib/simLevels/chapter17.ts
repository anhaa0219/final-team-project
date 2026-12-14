// Бүлэг 17 — Гадна талын гэрэлтүүлэх хэрэгслийг хэрэглэх: шөнийн жолоодлого.
import { oncoming, REASON, RED_ON_ARRIVAL } from './common';
import { column, plus, withRows } from './tiles';
import type { SimLevel } from './types';

const BASE = { chapter: 17, limitKmh: 60, night: true } as const;
const DARK = 'Шөнө гэрэл асаалгүй явлаа.';

export const CHAPTER_17: SimLevel[] = [
  {
    ...BASE,
    id: '17.1',
    position: 1,
    title: 'Шөнө ойрын гэрэл',
    task: 'Шөнө болжээ. Хөдлөхөөсөө өмнө ойрын гэрлээ (L) асааж, замын төгсгөл хүртэл яв.',
    law: {
      clause: null,
      text: 'Харанхуй үед хөдөлж буй тээврийн хэрэгсэл ойрын эсвэл холын гэрлээ асаана.',
    },
    tiles: column([0, 1, 2, 3, 4, 5]),
    player: { at: [0, 0], dir: 'n' },
    rules: ['headlights'],
    flaw: 'noLights',
    flawReason: DARK,
    questions: ['17.1', '17.2'],
  },
  {
    ...BASE,
    id: '17.2',
    position: 2,
    title: 'Эсрэг машинд гялбуулахгүй',
    task: 'Шөнө хоосон зам дээр холын гэрэл (L-г хоёр дарна) хэрэглэж болно. Эсрэгээс машин ирэхэд ойрын гэрэлд шилж.',
    law: {
      clause: null,
      text: 'Эсрэгээс ирж буй тээврийн хэрэгсэл 150 м-ээс ойртоход холын гэрлийг ойрын гэрэлд шилжүүлнэ.',
    },
    tiles: column([0, 1, 2, 3, 4, 5, 6, 7]),
    player: { at: [0, 0], dir: 'n' },
    traffic: oncoming(7, 2, 8),
    rules: ['headlights', 'dipBeam'],
    flaw: 'highBeam',
    flawReason: 'Эсрэг машинд холын гэрлээ унтраасангүй.',
    questions: ['17.3', '17.4', '17.5'],
  },
  {
    ...BASE,
    id: '17.3',
    position: 3,
    title: 'Шөнийн уулзвар',
    task: 'Гэрлээ (L) асаа. Шөнийн уулзварт улаан гэрэлд зогсоод ногоон асахад шулуун яв.',
    law: {
      clause: null,
      text: 'Шөнө ч гэрлэн дохионы шаардлага өдрийнхтэй ижил. Харанхуйд бусад оролцогч таныг зөвхөн гэрлээр тань хардаг.',
    },
    tiles: plus(2, { control: 'light', crosswalks: true }),
    player: { at: [0, 0], dir: 'n' },
    light: RED_ON_ARRIVAL,
    rules: ['headlights', 'redLight'],
    flaw: 'runRed',
    flawReason: REASON.red,
  },
  {
    ...BASE,
    id: '17.4',
    position: 4,
    title: 'Шөнө явган хүн',
    task: 'Гэрлээ (L) асаа. Шөнө явган хүн бараг харагдахгүй: гарцанд ойртохдоо хурдаа бууруулж, гарч буй хүнд зам тавь.',
    law: {
      clause: null,
      text: 'Харанхуйд явган зорчигч хол харагдахгүй. Гарцанд ойртохдоо зогсоход бэлэн хурдтай явна.',
    },
    tiles: withRows(column([0, 1, 2, 3, 4]), [2], { crosswalk: true }),
    player: { at: [0, 0], dir: 'n' },
    walkers: [{ id: 'walker', crosswalk: 0, fromSide: 'right', triggerM: 35 }],
    rules: ['headlights', 'yieldPedestrian'],
    flaw: 'noYield',
    flawReason: REASON.yieldWalker,
  },
  {
    ...BASE,
    id: '17.5',
    position: 5,
    title: 'Шөнө замын хажууд зогсох',
    task: 'Гэрлээ (L) асаагаад яв. Ногоон хайрцагт зогсоод осол ослын дохио (H) асаа, бусдад харагдаарай.',
    law: {
      clause: null,
      text: 'Харанхуйд зорчих хэсэгт албадан зогсвол осол ослын дохио, байрлалын гэрлээ асаана.',
    },
    tiles: column([0, 1, 2, 3, 4, 5]),
    player: { at: [0, 0], dir: 'n' },
    goal: { atM: 130, hazard: true },
    rules: ['headlights'],
    flaw: 'noHazard',
    flawReason: 'Зогсоод осол ослын дохио асаасангүй.',
    questions: ['8.6'],
  },
];
