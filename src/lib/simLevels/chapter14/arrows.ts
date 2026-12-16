// Бүлэг 14 — нэмэгдэл хэсгийн ногоон сум: улаан гэрэлтэй ч сумны дагуу эргэж болно, бүгдэд зам тавина.
import { comes } from '../actors';
import { RED_ON_ARRIVAL, REASON } from '../common';
import { plus } from '../tiles';
import type { SimLevel } from '../types';

const BASE = { chapter: 14, limitKmh: 60 } as const;
const ARROW_LAW =
  'Нэмэгдэл хэсгийн ногоон сум асвал үндсэн гэрэл улаан байсан ч сумны заасан чигт явж болно. Ингэхдээ бусад чигээс явж буй бүх тээврийн хэрэгсэл, явган зорчигчид зам тавина.';

export const ARROWS: SimLevel[] = [
  {
    ...BASE,
    id: '14.24',
    position: 24,
    title: 'Ногоон сумаар баруун тийш',
    task: 'Үндсэн гэрэл улаан, нэмэгдэл хэсгийн ногоон сум асаж байна. Баруун тийш эргэж болно, гэхдээ зүүн талаас ногоон гэрлээр ирж буй машиныг өнгөрөө.',
    law: { clause: null, text: ARROW_LAW },
    tiles: plus(2, { control: 'light' }),
    light: { ...RED_ON_ARRIVAL, arrow: 'right' },
    player: { at: [0, 0], dir: 'n', turns: ['right'] },
    traffic: [comes('left', 'fromLeft', 20)],
    rules: ['redLight', 'yieldVehicle'],
    flaw: 'noYield',
    flawReason: REASON.yieldCar,
    questions: ['14.17', '14.19', '14.21', '7.7', '7.11'],
  },
  {
    ...BASE,
    id: '14.25',
    position: 25,
    title: 'Ногоон сумаар зүүн тийш',
    task: 'Улаан гэрэл ба зүүн тийш ногоон сум. Зүүн тийш эргэж болно: баруун болон зүүн талаас ногоон гэрлээр ирж буй машинуудыг өнгөрөө.',
    law: { clause: null, text: ARROW_LAW },
    tiles: plus(2, { control: 'light' }),
    light: { ...RED_ON_ARRIVAL, arrow: 'left' },
    player: { at: [0, 0], dir: 'n', turns: ['left'] },
    traffic: [comes('right', 'fromRight', 18), comes('left', 'fromLeft', 25)],
    rules: ['redLight', 'yieldVehicle'],
    flaw: 'noYield',
    flawReason: REASON.yieldCar,
    questions: ['14.23'],
  },
  {
    ...BASE,
    id: '14.26',
    position: 26,
    title: 'Сум чигээрээ явахад биш',
    task: 'Баруун тийш ногоон сум асаж байгаа ч та чигээрээ явна. Үндсэн ногоон гэрэл асахыг зогс-шугамын өмнө хүлээ.',
    law: {
      clause: null,
      text: 'Нэмэгдэл хэсгийн сум зөвхөн заасан чигт явахыг зөвшөөрнө. Чигээрээ явах жолооч үндсэн ногоон гэрэл асахыг хүлээнэ.',
    },
    tiles: plus(2, { control: 'light' }),
    light: { ...RED_ON_ARRIVAL, arrow: 'right' },
    player: { at: [0, 0], dir: 'n' },
    rules: ['redLight'],
    flaw: 'runRed',
    flawReason: REASON.red,
    questions: ['7.14', '9.59', '9.60'],
  },
];
