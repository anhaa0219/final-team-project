// Бүлэг 12 — уулзвар дундуур гүйцэх, гүйцэж буй машинд саад болохгүй байх.
import { leader, REASON } from '../common';
import { column, plus, withRows } from '../tiles';
import type { SimLevel } from '../types';

const BASE = { chapter: 12, limitKmh: 60 } as const;
const ROWS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export const COURTESY: SimLevel[] = [
  {
    ...BASE,
    id: '12.17',
    position: 17,
    title: 'Гол замын уулзварт гүйцэж болно',
    task: 'Та гол замаар явж байна, уулзвар зохицуулагчгүй. Гол замаар явахдаа уулзвар дээр ч гүйцэж болно: эсрэг эгнээ чөлөөтэй бол ачааны машиныг уулзварын өмнөөс гүйцэж эхэл. Уулзварын цаана төвийн шугам үргэлжилсэн болно — тэнд гүйцэхгүй.',
    law: {
      clause: null,
      text: 'Зохицуулагчгүй уулзварт гол замаар явж байгаа бол гүйцэж түрүүлж болно; тэнцүү замын уулзварт болохгүй. Эсрэг урсгалыг тусгаарласан үргэлжилсэн шугамыг давж гүйцэхийг хориглоно.',
    },
    tiles: withRows(plus(4, { control: 'main', mainAxis: 'ns' }, { arm: 5 }), [7, 8], {
      solidLine: true,
    }),
    player: { at: [0, 0], dir: 'n' },
    traffic: [
      leader('truck', 25),
      {
        id: 'side',
        kind: 'car',
        route: { at: [2, 4], dir: 'w' },
        speedKmh: 30,
        startAtPlayerM: 60,
      },
    ],
    passing: [
      { fromM: 282, toM: 358, allowed: false },
      { fromM: 90, toM: 262, allowed: true },
    ],
    rules: [],
    flaw: 'badOvertake',
    flawReason: REASON.pass,
    questions: ['12.7'],
  },
  {
    ...BASE,
    id: '12.18',
    position: 18,
    title: 'Таныг гүйцэж байхад',
    task: 'Удаан ачааны машины араас явж байна, гүйцэж болох хэсэг. Араас улаан машин таныг гүйцэж эхэлжээ: тэр өнгөртөл эсрэг эгнээ рүү бүү гар, хурдаа бүү нэм. Тэр урд гарсны дараа, эсрэг эгнээ чөлөөтэй бол ачааны машиныг гүйц.',
    law: {
      clause: null,
      text: 'Араас яваа тээврийн хэрэгсэл гүйцэж түрүүлж эхэлсэн бол гүйцэж түрүүлэхийг хориглоно. Гүйцэгдэж буй жолооч хурдаа нэмэх болон бусад үйлдлээр саад учруулахыг хориглоно.',
    },
    tiles: column([...ROWS, 10, 11, 12, 13]),
    player: { at: [0, 1], dir: 'n' },
    traffic: [
      leader('truck', 25, 0, 2),
      {
        id: 'overtaker',
        kind: 'car',
        route: { at: [0, 0], dir: 'n', pass: [170, 340] },
        speedKmh: 60,
        startAtPlayerM: 100,
      },
    ],
    passing: [{ fromM: 200, toM: 500, allowed: true }],
    rules: ['beingPassed'],
    flaw: 'noYield',
    flawReason: 'Таныг гүйцэж байхад гүйцэж түрүүлэхээр гарлаа.',
    questions: ['12.4', '12.5'],
  },
];
