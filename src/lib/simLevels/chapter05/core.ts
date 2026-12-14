// Бүлэг 5 — Замын тэмдэг: тэмдгийг уншаад түүний дагуу жолоодох.
import { column, plus, signAt, tee, withRows } from '../tiles';
import type { SimLevel } from '../types';

const BASE = { chapter: 5, limitKmh: 60 } as const;
const WRONG_TURN = 'Буруу тийш эргэлээ.';

export const CORE: SimLevel[] = [
  {
    ...BASE,
    id: '5.1',
    position: 1,
    title: '"Орохыг хориглоно"',
    task: 'Уулзварын баруун талын замд "Орохыг хориглоно" тэмдэг байна. Зүүн дохио (Q) асааж, зүүн тийш эргэ.',
    law: {
      clause: null,
      text: '"Орохыг хориглоно" тэмдэг бүх тээврийн хэрэгслийг тухайн чиглэлд орохыг хориглоно. Ихэвчлэн нэг чиглэлтэй замын гарц дээр байрлана.',
    },
    tiles: signAt(plus(2, { control: 'none' }), [1, 2], [{ type: 'noEntry', dir: 'e' }]),
    player: { at: [0, 0], dir: 'n', turns: ['left'] },
    rules: ['signal'],
    flaw: 'wrongTurn',
    flawReason: WRONG_TURN,
  },
  {
    ...BASE,
    id: '5.2',
    position: 2,
    title: '"Зам тавьж өг"',
    task: 'Туслах замаас гол зам руу зүүн тийш эргэнэ (Q). "Зам тавьж өг" тэмдэг байна: гол замаар зүүн талаас ирж буй машиныг өнгөрөө.',
    law: {
      clause: null,
      text: '"Зам тавьж өг" тэмдэгтэй замаас гарахдаа гол замаар явж буй тээврийн хэрэгсэлд зам тавина. Шаардлагатай бол зогсоно.',
    },
    tiles: tee(
      2,
      {
        control: 'main',
        mainAxis: 'ew',
        signs: [
          { type: 'giveWay', dir: 'n' },
          { type: 'mainRoad', dir: 'e' },
          { type: 'mainRoad', dir: 'w' },
        ],
      },
      'n',
    ),
    player: { at: [0, 0], dir: 'n', turns: ['left'] },
    traffic: [
      {
        id: 'main',
        kind: 'car',
        route: { at: [-2, 2], dir: 'e' },
        speedKmh: 45,
        startAtPlayerM: 30,
      },
    ],
    rules: ['yieldVehicle', 'signal'],
    flaw: 'noYield',
    flawReason: 'Давуу эрхтэй тээврийн хэрэгсэлд зам тавьсангүй.',
    questions: ['5.44', '6.26'],
  },
  {
    ...BASE,
    limitKmh: 20,
    id: '5.3',
    position: 3,
    title: '"Хүүхэд" ба 20',
    task: '"Болгоомжил, хүүхэд" тэмдгийн дараа сургуулийн өмнөх "20" бүсэд цагт 20 км-ээс бүү хэтрүүл. Гарцаар гарч буй хүүхдэд зам тавь.',
    law: {
      clause: null,
      text: '"Болгоомжил, хүүхэд" тэмдэг сургууль, цэцэрлэгийн ойролцоо байрлана. Хурдны хязгаарын тэмдэг "Бүх хязгаарлалтын төгсгөл" хүртэл үйлчилнэ.',
    },
    tiles: signAt(
      signAt(
        signAt(
          withRows(
            withRows(column([0, 1, 2, 3, 4, 5, 6], { limitKmh: 60 }), [2, 3, 4], { limitKmh: 20 }),
            [3],
            {
              crosswalk: true,
            },
          ),
          [0, 1],
          [{ type: 'children', dir: 'n' }],
        ),
        [0, 2],
        [{ type: 'speed20', dir: 'n' }],
      ),
      [0, 5],
      [{ type: 'endAll', dir: 'n' }],
    ),
    player: { at: [0, 0], dir: 'n' },
    walkers: [{ id: 'child', crosswalk: 0, fromSide: 'right', triggerM: 30 }],
    rules: ['yieldPedestrian'],
    flaw: 'speed',
    flawReason: 'Хурд хэтрүүллээ: 20 км/ц.',
    questions: ['11.15'],
  },
  {
    ...BASE,
    id: '5.4',
    position: 4,
    title: '"Зүүн тийш эргэхийг хориглоно"',
    task: 'Гэрлэн дохиотой уулзварт зүүн тийш эргэхийг хориглосон тэмдэг байна. Баруун дохио (E) асааж, ногоон гэрлээр баруун тийш эргэ.',
    law: {
      clause: null,
      text: '"Зүүн тийш эргэхийг хориглоно" тэмдэг тэмдгийн дараах уулзварт зүүн тийш эргэх, буцаж эргэхийг хориглоно.',
    },
    tiles: signAt(plus(2, { control: 'light' }), [0, 1], [{ type: 'noLeft', dir: 'n' }]),
    player: { at: [0, 0], dir: 'n', turns: ['right'] },
    light: { greenS: 40, offsetS: 0 },
    rules: ['signal', 'redLight'],
    flaw: 'wrongTurn',
    flawReason: WRONG_TURN,
  },
  {
    ...BASE,
    id: '5.5',
    position: 5,
    title: '"Зөвхөн шулуун"',
    task: 'Гол замаар явж байна. Уулзварын өмнө "Зөвхөн шулуун" тэмдэг байна: эргэлгүй шулуун гар.',
    law: {
      clause: null,
      text: 'Заасан чиглэлд явах тэмдэг: зөвхөн сумаар заасан чиглэлд явахыг зөвшөөрнө. Гол замын тэмдэг таныг уулзварт давуу эрхтэй гэдгийг илэрхийлнэ.',
    },
    tiles: signAt(
      plus(2, {
        control: 'main',
        mainAxis: 'ns',
        signs: [
          { type: 'giveWay', dir: 'e' },
          { type: 'giveWay', dir: 'w' },
        ],
      }),
      [0, 1],
      [
        { type: 'aheadOnly', dir: 'n' },
        { type: 'mainRoad', dir: 'n' },
      ],
    ),
    player: { at: [0, 0], dir: 'n', turns: ['straight'] },
    traffic: [
      {
        id: 'side',
        kind: 'car',
        route: { at: [-2, 2], dir: 'e' },
        speedKmh: 35,
        startAtPlayerM: 20,
      },
    ],
    rules: [],
    flaw: 'wrongTurn',
    flawReason: WRONG_TURN,
    questions: ['5.51', '5.57', '6.35'],
  },
];
