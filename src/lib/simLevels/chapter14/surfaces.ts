// Бүлэг 14 — тойрогт нийлэх, шороон ба хучилттай зам огтлолцсон тэмдэггүй уулзвар.
import { comes } from '../actors';
import { REASON } from '../common';
import { plus, tee, withCrossRoad, withRows } from '../tiles';
import type { SimLevel } from '../types';

const BASE = { chapter: 14, limitKmh: 60 } as const;
const PAVED_LAW =
  'Хучилттай зам шороон замаас давуу. Шороон замаас хучилттай замд гарахдаа хучилттай замаар яваа бүх тээврийн хэрэгсэлд зам тавина.';

export const SURFACES: SimLevel[] = [
  {
    ...BASE,
    id: '14.45',
    position: 45,
    title: 'Тойрогт яваад зам тавь',
    task: '"Тойрог хөдөлгөөн", "Зам тавьж өг" тэмдэгтэй тойрогт чигээрээ гарна. Тойрогт аль хэдийн яваа машин түрүүлнэ: түүнийг өнгөрөөгөөд дараа нь ор.',
    law: {
      clause: null,
      text: '«Зам тавьж өг» тэмдэгтэй тойрогт нийлэхдээ тойрогт яваа тээврийн хэрэгсэлд зам тавина.',
    },
    tiles: plus(2, { control: 'none', round: true }),
    player: { at: [0, 0], dir: 'n' },
    traffic: [{ ...comes('left', 'ring', 22), route: { at: [-1, 2], dir: 'e' } }],
    rules: ['yieldVehicle'],
    flaw: 'noYield',
    flawReason: REASON.yieldCar,
    questions: ['14.49'],
  },
  {
    ...BASE,
    id: '14.46',
    position: 46,
    title: 'Шороон замаас зүүн тийш',
    task: 'Та шороон замаар ирж, тэмдэггүй уулзварт хучилттай зам руу зүүн тийш эргэнэ. Хучилттай зам давуу: зүүн, баруун талаас ирж буй хоёр машинд хоёуланд нь зам тавь.',
    law: { clause: null, text: PAVED_LAW },
    tiles: withRows(tee(2, { control: 'none' }, 'n'), [0, 1], { surface: 'dirt' }),
    player: { at: [0, 0], dir: 'n', turns: ['left'] },
    traffic: [comes('left', 'left', 20), comes('right', 'right', 40)],
    rules: ['yieldVehicle'],
    flaw: 'noYield',
    flawReason: REASON.yieldCar,
    questions: ['14.44'],
  },
  {
    ...BASE,
    id: '14.47',
    position: 47,
    title: 'Харанхуйд хучилт ялгагдахгүй',
    task: 'Шөнө, гэрлээ асаагаад яв. Тэмдэггүй уулзварт ямар зам гол болохыг харанхуйд ялгахгүй байна: өөрийгөө туслах замаар явж байна гэж үзээд зүүн талаас ирж буй машинд ч зам тавь.',
    law: {
      clause: null,
      text: 'Хучилт байгаа эсэхийг тодорхойлж чадахгүй, тэмдэг байхгүй бол өөрийгөө туслах замаар явж байна гэж үзэж зам тавина.',
    },
    tiles: withRows(plus(2, { control: 'none' }), [0, 1, 3, 4], { surface: 'dirt' }),
    player: { at: [0, 0], dir: 'n' },
    night: true,
    traffic: [comes('left', 'left', 25)],
    rules: ['yieldVehicle', 'headlights'],
    flaw: 'noYield',
    flawReason: REASON.yieldCar,
    questions: ['14.10'],
  },
  {
    ...BASE,
    id: '14.48',
    position: 48,
    title: 'Хучилттай замаас шороон зам руу',
    task: 'Зүүн дохио (Q) асааж, шороон зам руу зүүн тийш эргэ. Өөдөөс чигээрээ яваа машинд зам тавь. Шороон замаас гарч ирж буй ачааны машин харин танд зам тавина.',
    law: {
      clause: null,
      text: 'Хучилттай зам шороон замаас давуу тул шороон замаас гарч буй жолооч зам тавина. Зүүн тийш эргэхдээ өөдөөс чигээрээ яваа тээврийн хэрэгсэлд зам тавина.',
    },
    tiles: withCrossRoad(tee(2, { control: 'none' }, 'e'), { surface: 'dirt' }),
    player: { at: [0, 0], dir: 'n', turns: ['left'] },
    traffic: [
      comes('ahead', 'oncoming', 30),
      // the truck on the dirt road stops at its line and waits until the player has turned
      comes('left', 'truck', 10, { kind: 'truck', turns: ['right'], stopAtM: 93, goAfterS: 24 }),
    ],
    rules: ['yieldVehicle', 'signal'],
    flaw: 'noYield',
    flawReason: REASON.yieldCar,
    questions: ['14.51'],
  },
];
