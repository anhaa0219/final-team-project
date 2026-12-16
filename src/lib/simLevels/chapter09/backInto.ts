// Бүлэг 9 — хашаа, хажуугийн гудам руу ухарч орох: ухрахыг хориглосон газар биш бол бусдад саад
// учруулахгүйгээр болно.
import { tee, withCrossRoad } from '../tiles';
import type { SimLevel } from '../types';

const BASE = {
  chapter: 9,
  limitKmh: 60,
  rules: ['yieldReverse'],
  flaw: 'noYield',
  flawReason: 'Ухрахдаа бусдад саад учрууллаа.',
} as const;
const BACK_LAW =
  'Ухрахыг хориглосон газар биш бол бусдад саад учруулахгүй, аюулгүй байдлыг хангасан нөхцөлд ухарч болно. Ухрахын өмнө ойртож буй тээврийн хэрэгсэл байгаа эсэхийг шалгаж, тэднийг өнгөрөөнө.';

export const BACK_INTO: SimLevel[] = [
  {
    ...BASE,
    rules: [...BASE.rules],
    id: '9.44',
    position: 44,
    title: 'Хашаа руу ухарч орох',
    task: 'Зүүн гар талын хашааны орцыг өнгөрөөд зогс. Хашаа руу ухарч орно (R): эсрэг эгнээг хөндлөн гарах тул өөдөөс ирж буй машиныг өнгөрөөгөөд, зам чөлөөтэй болсны дараа ухар.',
    law: { clause: null, text: BACK_LAW },
    tiles: withCrossRoad(tee(2, { control: 'none' }, 'e', { arm: 3 }), { surface: 'yard' }),
    player: {
      at: [0, 0],
      dir: 'n',
      backInto: { atM: 110.75, side: 'left', radiusM: 9, deepM: 8 },
    },
    traffic: [
      { id: 'oncoming', kind: 'car', route: { at: [0, 5], dir: 's' }, speedKmh: 40, delayS: 7 },
    ],
    questions: ['9.72'],
  },
  {
    ...BASE,
    rules: [...BASE.rules],
    id: '9.45',
    position: 45,
    title: 'Гудам руу ухарч ороод буцах',
    task: 'Ирсэн зүг рүүгээ буцна. Баруун гар талын гудамыг өнгөрөөд зогс, гудам руу ухарч ор (R). Гудамнаас гарч ирж буй машиныг эхлээд өнгөрөө. Дараа нь гудамнаас урагшаа гараад зүүн тийш эргэж буцаж яв.',
    law: { clause: null, text: BACK_LAW },
    tiles: tee(2, { control: 'none' }, 'w', { arm: 3 }),
    player: {
      at: [0, 0],
      dir: 'n',
      backInto: {
        atM: 108.75,
        side: 'right',
        radiusM: 7,
        deepM: 6,
        then: { at: [1, 2], dir: 'w', turns: ['left'] },
      },
    },
    traffic: [
      {
        id: 'fromSide',
        kind: 'car',
        route: { at: [3, 2], dir: 'w', turns: ['left'] },
        speedKmh: 30,
        delayS: 4.5,
      },
    ],
    questions: ['9.73'],
  },
];
