// Бүлэг 7 — Замын хөдөлгөөн зохицуулах дохио: замын цагдаагийн дохиог уншиж жолоодох.
import { GREEN_WAVE, REASON } from './common';
import { plus, signAt } from './tiles';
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
    questions: ['7.28'],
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
    questions: ['7.21', '7.23', '7.24'],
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
    questions: ['7.2'],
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
    questions: ['7.32', '7.36'],
  },
  {
    ...BASE,
    id: '7.6',
    position: 6,
    title: 'Зүүн хажуугаас бүх чигт',
    task: 'Зохицуулагч баруун гараа урагш сунгаж, зүүн хажуугаа тан руу харуулж байна: бүх чигт явж болно. Зүүн дохио (Q) асааж, зүүн тийш эргэ.',
    law: {
      clause: null,
      text: 'Зохицуулагч баруун гараа урагш сунгасан үед түүний зүүн хажуу талаас ирж буй тээврийн хэрэгсэл бүх чигт явж болно. Түүний дохио тэмдгийн заалтаас давуу.',
    },
    tiles: plus(2, { control: 'officer', officer: [{ pose: 'forward', facing: 'w' }] }),
    player: { at: [0, 0], dir: 'n', turns: ['left'] },
    rules: ['officerSignal', 'signal'],
    flaw: 'noSignal',
    flawReason: REASON.signal,
    questions: ['7.3', '7.27', '7.31', '7.34'],
  },
  {
    ...BASE,
    id: '7.7',
    position: 7,
    title: 'Гэрэл ба заах тэмдэг',
    task: 'Ногоон гэрэл асаж байна, уулзварын өмнө "Баруун тийш явна" тэмдэг байна. Гэрэл ажиллаж байхад ч заах тэмдгийг дагана: баруун дохио (E) асааж, баруун тийш эргэ.',
    law: {
      clause: null,
      text: 'Гэрлэн дохио ажиллаж байхад дарааллын тэмдэг үйлчлэхгүй, харин заах тэмдгийн шаардлагыг биелүүлнэ.',
    },
    tiles: signAt(plus(2, { control: 'light' }), [0, 1], [{ type: 'rightOnly', dir: 'n' }]),
    player: { at: [0, 0], dir: 'n', turns: ['right'] },
    light: GREEN_WAVE,
    rules: ['redLight', 'signal'],
    flaw: 'wrongTurn',
    flawReason: 'Буруу тийш эргэлээ.',
    questions: ['7.4'],
  },
  {
    ...BASE,
    id: '7.8',
    position: 8,
    title: 'Дохиураар зогсоох',
    task: 'Зохицуулагч дохиураа таны машин руу чиглүүлэв. Замын баруун захад, ногоон хайрцагт зогс.',
    law: {
      clause: null,
      text: 'Зохицуулагч дохиураа тээврийн хэрэгсэл рүү чиглүүлбэл жолооч заасан газарт эсвэл бусдад саад болохгүй байранд зогсоно. Түүний дохио тэмдгээс давуу.',
    },
    tiles: plus(2, { control: 'officer', officer: [{ pose: 'point', facing: 's' }] }),
    player: { at: [0, 0], dir: 'n' },
    goal: { atM: 45, withinM: 6 },
    rules: ['officerSignal'],
    flaw: 'noStop',
    flawReason: 'Заасан газар зогссонгүй.',
    questions: ['7.22', '7.38', '7.39'],
  },
  {
    ...BASE,
    rules: [...BASE.rules],
    id: '7.9',
    position: 9,
    title: 'Баруун хажуугаас',
    task: 'Зохицуулагч баруун гараа урагш сунгаж, баруун хажуугаа тан руу харуулж байна: уулзвар руу орохыг хориглоно. Зогс. Тэр эргэж зүүн хажуугаа харуулахад шулуун яв.',
    law: {
      clause: null,
      text: 'Зохицуулагч баруун гараа урагш сунгасан үед түүний баруун хажуу ба нуруу талаас явахыг хориглоно. Зүүн хажуу талаас бүх чигт явна.',
    },
    tiles: plus(2, {
      control: 'officer',
      officer: [
        { pose: 'forward', facing: 'e', untilPlayerM: NEAR_M },
        { pose: 'forward', facing: 'e', seconds: 6 },
        { pose: 'forward', facing: 'w' },
      ],
    }),
    player: { at: [0, 0], dir: 'n' },
    flawReason: FLAW_REASON,
    questions: ['7.33'],
  },
  {
    ...BASE,
    id: '7.10',
    position: 10,
    title: 'Гараа доош буулгасан',
    task: 'Зохицуулагч гараа доош буулгаж, хажуугаа тан руу харуулж байна: шулуун, баруун тийш явж болно. Баруун дохио (E) асааж, баруун тийш эргэ.',
    law: {
      clause: null,
      text: 'Зохицуулагч гараа доош буулгасан үед түүний хажуу талаас шулуун болон баруун тийш явна. Түүний дохио тэмдгээс давуу.',
    },
    tiles: plus(2, { control: 'officer', officer: [{ pose: 'down', facing: 'e' }] }),
    player: { at: [0, 0], dir: 'n', turns: ['right'] },
    rules: ['officerSignal', 'signal'],
    flaw: 'noSignal',
    flawReason: REASON.signal,
    questions: ['7.25', '7.37'],
  },
];
