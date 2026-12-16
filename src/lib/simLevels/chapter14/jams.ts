// Бүлэг 14 — уулзварын цаана түгжрэл: ногоон гэрэлтэй, гол замтай байсан ч уулзварт орж зогсохгүй.
import { GREEN_WAVE, jamPast, REASON } from '../common';
import { plus } from '../tiles';
import type { SimLevel } from '../types';

const BASE = {
  chapter: 14,
  limitKmh: 60,
  flaw: 'enterBlocked',
  flawReason: REASON.keepClear,
} as const;
const JAM_LAW =
  'Түгжрэлээс болж уулзварт зогсохоор бол ногоон гэрэлтэй эсвэл давуу эрхтэй байсан ч уулзварт орохыг хориглоно: хөндлөн урсгалын замыг хаана.';

export const JAMS: SimLevel[] = [
  {
    ...BASE,
    id: '14.42',
    position: 42,
    title: 'Ногоон гэрэлтэй ч түгжрэлд орохгүй',
    task: 'Ногоон гэрэл асаж байгаа ч уулзварын цаана машинууд зогсож байна. Зогс-шугамын өмнө хүлээ: урд машин хөдөлж, уулзварын цаана зай гарсны дараа нэвтэр.',
    law: { clause: null, text: JAM_LAW },
    tiles: plus(2, { control: 'light' }),
    light: GREEN_WAVE,
    player: { at: [0, 0], dir: 'n' },
    traffic: jamPast(109, 22),
    rules: ['keepClear', 'redLight'],
    questions: ['14.7'],
  },
  {
    ...BASE,
    id: '14.43',
    position: 43,
    title: 'Гол замтай ч түгжрэлд орохгүй',
    task: 'Та гол замаар явж байна. Уулзварын цаана хөдөлгөөн саатжээ: уулзварт орж зогсож болохгүй. Уулзварын өмнө хүлээгээд, цаана зай гарсны дараа нэвтэр.',
    law: { clause: null, text: JAM_LAW },
    tiles: plus(2, { control: 'main', mainAxis: 'ns' }),
    player: { at: [0, 0], dir: 'n' },
    traffic: jamPast(109, 22),
    rules: ['keepClear'],
    questions: ['14.8'],
  },
  {
    ...BASE,
    id: '14.44',
    position: 44,
    title: 'Ногоон асахад уулзварт үлдсэн машин',
    task: 'Улаан гэрэлд зогсоно. Ногоон асахад хөндлөн замын ачааны машин уулзвараас гарч амжаагүй байна: түүнийг гарч дуустал хүлээгээд нэвтэр.',
    law: {
      clause: null,
      text: 'Ногоон гэрэл асахад уулзвар нэвтэрч дуусаагүй тээврийн хэрэгсэлд зам тавьж өгнө: тэр зөвшөөрсөн дохиогоор орсон.',
    },
    tiles: plus(2, { control: 'light' }),
    light: { greenS: 12, offsetS: 16 }, // east–west green first, the player's at 16 s
    player: { at: [0, 0], dir: 'n' },
    traffic: [
      {
        id: 'truck',
        kind: 'truck',
        route: { at: [-2, 2], dir: 'e' },
        speedKmh: 40,
        stopAtM: 103.5, // across the player's lane, still in the junction
        goAfterS: 20,
      },
    ],
    rules: ['yieldVehicle', 'redLight'],
    flaw: 'noYield',
    flawReason: REASON.yieldCar,
    questions: ['14.29'],
  },
];
