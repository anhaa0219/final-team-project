// Бүлэг 9 — зорчих хэсэг нарийн бол замын баруун захаас буцаж эргэнэ: өөдөөс болон араас ирж
// буй тээврийн хэрэгсэлд зам тавьсны дараа.
import { tee } from '../tiles';
import type { SimLevel } from '../types';

export const TURN_BACK: SimLevel[] = [
  {
    id: '9.43',
    chapter: 9,
    position: 43,
    limitKmh: 60,
    title: 'Нарийн замд баруун захаас буцаж эргэх',
    task: 'Зорчих хэсэг нарийн: замын баруун захаас буцаж эргэнэ. Уулзварыг өнгөрсний дараа баруун захдаа зогсоод, өөдөөс ирж буй ачааны машин болон араас ирж буй машиныг өнгөрөө. Зам чөлөөтэй болмогц буцаж эргээд ирсэн зүгтээ яв.',
    law: {
      clause: null,
      text: 'Зорчих хэсгийн өргөн хүрэлцэхгүй бол замын баруун захаас буцаж эргэж болно. Ингэхдээ өөдөөс болон араас ирж буй тээврийн хэрэгсэлд зам тавина.',
    },
    tiles: tee(2, { control: 'none' }, 'w', { arm: 4 }),
    player: { at: [0, 0], dir: 'n', uTurnAtM: 150 },
    traffic: [
      { id: 'truck', kind: 'truck', route: { at: [0, 6], dir: 's' }, speedKmh: 45, delayS: 7 },
      {
        id: 'behind',
        kind: 'car',
        route: { at: [0, 0], dir: 'n', turns: ['right'] },
        speedKmh: 40,
        startAtPlayerM: 60,
      },
    ],
    rules: ['yieldUTurn'],
    flaw: 'noYield',
    flawReason: 'Буцаж эргэхдээ өөдөөс болон араас ирж буй тээврийн хэрэгсэлд зам тавьсангүй.',
    questions: ['9.62'],
  },
];
