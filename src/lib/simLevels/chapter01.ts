// Бүлэг 1 — Нэр томьёо ба тодорхойлолт: үндсэн ойлголт бүрийг замд таньж жолоодох.
import { GREEN_WAVE, leader, oncoming, REASON, RED_ON_ARRIVAL } from './common';
import { column, plus, signAt, withRows } from './tiles';
import type { SimLevel } from './types';

const BASE = { chapter: 1, limitKmh: 60 } as const;

export const CHAPTER_1: SimLevel[] = [
  {
    ...BASE,
    id: '1.1',
    position: 1,
    title: 'Зорчих хэсэг',
    task: 'Зорчих хэсгийн өөрийн (баруун) хагасаар замын төгсгөл хүртэл яв. Эсрэгээс машинууд ирнэ.',
    law: {
      clause: null,
      text: 'Зорчих хэсэг — тээврийн хэрэгсэл явах замын хэсэг. Хоёр урсгалтай замд түүний баруун хагас нь таны чиглэлийнх, зүүн хагас нь эсрэг урсгалынх.',
    },
    tiles: column([0, 1, 2, 3, 4, 5]),
    player: { at: [0, 0], dir: 'n' },
    traffic: oncoming(5, 3),
    rules: [],
    flaw: 'oncomingLane',
    flawReason: REASON.oncoming,
  },
  {
    ...BASE,
    id: '1.2',
    position: 2,
    title: 'Уулзвар',
    task: 'Уулзвар гэдэг нь замууд огтлолцсон газар. Гэрлэн дохиотой уулзварт улаан гэрэлд зогсож, ногоон асахад шулуун гар.',
    law: {
      clause: null,
      text: 'Уулзвар — зорчих хэсгүүд нэг түвшинд огтлолцсон, нийлсэн, салсан газар. Гэрлэн дохиотой уулзварт улаан гэрлээр орохыг хориглоно.',
    },
    tiles: plus(2, { control: 'light' }),
    player: { at: [0, 0], dir: 'n' },
    light: RED_ON_ARRIVAL,
    rules: ['redLight'],
    flaw: 'runRed',
    flawReason: REASON.red,
  },
  {
    ...BASE,
    id: '1.3',
    position: 3,
    title: 'Явган хүний гарц',
    task: '"Явган хүний гарц" тэмдэг ба цагаан зураасыг ажигла. Гарцаар гарч буй хүнд зам тавь.',
    law: {
      clause: null,
      text: 'Явган хүний гарц — зорчих хэсгийг явган хүн хөндлөн гарахаар тэмдэг, тэмдэглэлээр тусгайлан заасан хэсэг.',
    },
    tiles: signAt(
      withRows(column([0, 1, 2, 3, 4]), [2], { crosswalk: true }),
      [0, 1],
      [{ type: 'pedWarn', dir: 'n' }],
    ),
    player: { at: [0, 0], dir: 'n' },
    walkers: [{ id: 'walker', crosswalk: 0, fromSide: 'left', triggerM: 35 }],
    rules: ['yieldPedestrian'],
    flaw: 'noYield',
    flawReason: REASON.yieldWalker,
  },
  {
    ...BASE,
    id: '1.4',
    position: 4,
    title: 'Зам тавих',
    task: '"Зам тавих" гэдэг нь бусдыг хурдаа өөрчлөхөд хүргэхгүй байх. Тэнцүү замын уулзварт баруун талаас ирж буй машиныг өнгөрөөж шулуун гар.',
    law: {
      clause: null,
      text: 'Зам тавих — давуу эрхтэй оролцогчийг чиглэл, хурдаа өөрчлөхөд хүргэж болох үйлдэл хийхгүй байх. Тэнцүү замын уулзварт баруун талынх давуу.',
    },
    tiles: plus(2, { control: 'none' }),
    player: { at: [0, 0], dir: 'n' },
    traffic: [
      {
        id: 'right',
        kind: 'car',
        route: { at: [2, 2], dir: 'w' },
        speedKmh: 40,
        startAtPlayerM: 18,
      },
    ],
    rules: ['yieldVehicle'],
    flaw: 'noYield',
    flawReason: REASON.yieldCar,
  },
  {
    ...BASE,
    id: '1.5',
    position: 5,
    title: 'Аюулгүй зай',
    task: 'Урд явж буй машиныг дагаж, гэрэлтэй уулзвараар гар. Түүнээс дор хаяж 1 секундийн зай барь.',
    law: {
      clause: null,
      text: 'Хөдөлгөөний аюулгүй зай — урд машин гэнэт зогсоход мөргөлгүй зогсож чадах зай. Ердийн нөхцөлд 2 секунд.',
    },
    tiles: plus(3, { control: 'light' }, { arm: 2 }),
    player: { at: [0, 0], dir: 'n' },
    light: GREEN_WAVE,
    traffic: [leader('car', 25)],
    rules: ['followDistance', 'redLight'],
    flaw: 'tailgate',
    flawReason: REASON.distance,
  },
];
