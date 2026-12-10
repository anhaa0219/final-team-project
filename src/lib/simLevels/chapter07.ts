// Бүлэг 7 — Замын хөдөлгөөн зохицуулах дохио: замын цагдаагийн дохиог уншиж жолоодох.
import { plus } from './tiles';
import type { SimLevel } from './types';

const BASE = { chapter: 7, limitKmh: 60, rules: ['officerSignal'], flaw: 'ignoreOfficer' } as const;
const FLAW_REASON = 'Зохицуулагчийн дохиог зөрчлөө.';
const NEAR_M = 70; // the player's front 70 m along: about 25 m before the stop line

export const CHAPTER_7: SimLevel[] = [
  {
    ...BASE,
    rules: [...BASE.rules],
    id: '7.1',
    position: 1,
    title: 'Хажуугаас нь яв',
    task: 'Уулзварт замын цагдаа зогсож байна. Тэр цээжээрээ тан руу харвал зогсох шугамын өмнө зогс. Хажуу талаа харуулж гараа тэлэхэд шулуун яв.',
    law: {
      clause: null,
      text: 'Зохицуулагч гараа хоёр тийш тэлсэн эсвэл доош буулгасан үед түүний хажуу талаас ирж буй тээврийн хэрэгсэл шулуун болон баруун тийш явна; цээж, нуруу талаас ирж буй нь зогсоно.',
    },
    tiles: plus(2, {
      control: 'officer',
      officer: [
        { pose: 'sides', facing: 's', untilPlayerM: NEAR_M },
        { pose: 'sides', facing: 's', seconds: 6 },
        { pose: 'sides', facing: 'e' },
      ],
    }),
    player: { at: [0, 0], dir: 'n' },
    traffic: [
      {
        id: 'cross',
        kind: 'car',
        route: { at: [2, 2], dir: 'w' },
        speedKmh: 40,
        startAtPlayerM: 55,
      },
    ],
    flawReason: FLAW_REASON,
  },
  {
    ...BASE,
    rules: [...BASE.rules],
    id: '7.2',
    position: 2,
    title: 'Баруун гар урагш',
    task: 'Цагдаа баруун гараа урагш сунгаж, цээжээрээ тан руу харж байна: шулуун явахыг хориглоно. Хүлээ. Тэр эргэж зүүн хажуугаа харуулахад шулуун яв.',
    law: {
      clause: null,
      text: 'Зохицуулагч баруун гараа урагш сунгасан үед түүний зүүн хажуу талаас бүх чигт, цээж талаас зөвхөн баруун тийш явж болно; баруун хажуу, нуруу талаас хориглоно.',
    },
    tiles: plus(2, {
      control: 'officer',
      officer: [
        { pose: 'forward', facing: 's', untilPlayerM: NEAR_M },
        { pose: 'forward', facing: 's', seconds: 6 },
        { pose: 'forward', facing: 'w' },
      ],
    }),
    player: { at: [0, 0], dir: 'n' },
    traffic: [
      {
        id: 'left',
        kind: 'car',
        route: { at: [2, 2], dir: 'w' },
        speedKmh: 40,
        startAtPlayerM: 55,
      },
    ],
    flawReason: FLAW_REASON,
  },
  {
    ...BASE,
    rules: [...BASE.rules],
    id: '7.3',
    position: 3,
    title: 'Гараа дээш',
    task: 'Цагдаа гараа дээш өргөвөл шар гэрэлтэй адил: зогсох шугамын өмнө зогс. Тэр дахин гараа тэлэхэд шулуун яв.',
    law: {
      clause: null,
      text: 'Зохицуулагч гараа дээш өргөсөн нь бүх чиглэлийн хөдөлгөөнийг хориглоно. Огцом тоормослохгүйгээр зогсож чадахгүй жолооч л цааш явна.',
    },
    tiles: plus(2, {
      control: 'officer',
      officer: [
        { pose: 'sides', facing: 'e', untilPlayerM: 55 },
        { pose: 'up', facing: 'e', seconds: 8 },
        { pose: 'sides', facing: 'e' },
      ],
    }),
    player: { at: [0, 0], dir: 'n' },
    flawReason: FLAW_REASON,
  },
  {
    ...BASE,
    rules: [...BASE.rules],
    id: '7.4',
    position: 4,
    title: 'Гэрлээс давуу',
    task: 'Гэрлэн дохио танд ногоон боловч цагдаа цээжээрээ тан руу харж байна: түүнийг дага, зогс. Гэрэл улаан болсон ч цагдаа хажуугаа харуулбал яв.',
    law: {
      clause: null,
      text: 'Зохицуулагч ажиллаж байвал хөдөлгөөний дарааллыг түүний дохио тогтооно: гэрлэн дохио болон дарааллын тэмдэг үйлчлэхгүй.',
    },
    tiles: plus(2, {
      control: 'officer',
      officer: [
        { pose: 'sides', facing: 's', seconds: 36 },
        { pose: 'sides', facing: 'e' },
      ],
    }),
    light: { greenS: 30, offsetS: 0 },
    player: { at: [0, 0], dir: 'n' },
    traffic: [
      {
        id: 'side',
        kind: 'car',
        route: { at: [2, 2], dir: 'w' },
        speedKmh: 40,
        startAtPlayerM: 50,
      },
    ],
    flaw: 'followsLight',
    flawReason: FLAW_REASON,
  },
  {
    ...BASE,
    rules: [...BASE.rules],
    id: '7.5',
    position: 5,
    title: 'Нуруу талаас',
    task: 'Цагдаа тан руу нуруугаа харуулж, гараа хоёр тийш тэлж байна: зогсох шугамын өмнө зогс. Тэр хажуу талаа харуулахад шулуун яв.',
    law: {
      clause: null,
      text: 'Зохицуулагчийн нуруу талаас ирж буй тээврийн хэрэгсэл түүний гар ямар байрлалтай байсан ч зогсоно.',
    },
    tiles: plus(2, {
      control: 'officer',
      officer: [
        { pose: 'sides', facing: 'n', untilPlayerM: NEAR_M },
        { pose: 'sides', facing: 'n', seconds: 6 },
        { pose: 'sides', facing: 'w' },
      ],
    }),
    player: { at: [0, 0], dir: 'n' },
    flawReason: FLAW_REASON,
  },
];
