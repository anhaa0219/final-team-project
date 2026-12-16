// Бүлэг 5 — "Гарцгүй зам": гарцгүйг мэдээлнэ, орох, зогсохыг хориглохгүй.
import { tee, signAt } from '../tiles';
import type { SimLevel } from '../types';

export const DEAD_END: SimLevel[] = [
  {
    chapter: 5,
    limitKmh: 60,
    id: '5.31',
    position: 31,
    title: '"Гарцгүй зам" руу орох',
    task: 'Зүүн талын зам руу "Гарцгүй зам" тэмдэг байна: тэр нь гарцгүйг л мэдээлнэ, орохыг хориглохгүй. Зүүн дохио (Q) асааж зүүн тийш эргээд, гарцгүй замын захад ногоон хайрцагт түр зогс.',
    law: {
      clause: null,
      text: '"Гарцгүй зам" тэмдэг цааш гарцгүйг мэдээлэх бөгөөд тэр зам руу орох, түүний захад түр ба удаан зогсохыг хориглохгүй.',
    },
    tiles: signAt(
      signAt(
        tee(2, { control: 'none' }, 'e', { arm: 3 }),
        [0, 1],
        [{ type: 'deadEndLeft', dir: 'n' }],
      ),
      [-1, 2],
      [{ type: 'deadEnd', dir: 'w' }],
    ),
    player: { at: [0, 0], dir: 'n', turns: ['left'] },
    flawRoute: { turns: ['straight'] },
    goal: { atM: 175, withinM: 7 },
    rules: ['signal'],
    flaw: 'wrongTurn',
    flawReason: 'Буруу тийш эргэлээ.',
    questions: ['5.99', '13.40'],
  },
];
