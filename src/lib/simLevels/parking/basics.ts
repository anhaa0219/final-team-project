// 25.1–25.4: the four ways into a space, on their own: nose in, backed in, along the kerb, slanted.
import type { SimLevel } from '../types';
import { BASE, passing, PLAYER, START_Z, STREET } from './base';
import { carPark, kerbSpaces } from './lots';

const square = carPark(Math.PI / 2);
const slanted = carPark(Math.PI / 3);
const kerb = kerbSpaces(-2, 5); // ends 5.5 m before the zebra at z = -40 (no stopping within 5 m of it)
const right = (i: number, noseOut = false) => ({ bay: i, noseOut });
const left = (i: number, noseOut = false) => ({ bay: square.perRow + i, noseOut });
const slantedLeft = (i: number) => ({ bay: slanted.perRow + i });

export const BASIC_LEVELS: SimLevel[] = [
  {
    ...BASE,
    rules: [],
    id: '25.1',
    position: 1,
    title: 'Урагшаа орох',
    task: 'Ногоон зайд урагшаа ор. Зүүн талаа барьж зай авч байгаад баруун тийш огцом эргэ. Багтахгүй бол ухарч засаарай.',
    law: {
      clause: '14.3',
      text: 'Зогсоолд байрлуулах хилийг тэмдэг, тэмдэглэлээр заасан байвал түүний дагуу байрлуулж зогсооно.',
    },
    tiles: STREET,
    player: PLAYER,
    traffic: passing(1, 9, 24),
    parking: {
      ...square,
      tasks: [{ kind: 'park', into: [square.bays[5]], facing: 'in' }],
      parked: [
        right(2),
        right(3, true),
        right(4),
        right(6),
        right(7),
        left(1),
        left(3),
        left(4, true),
        left(7),
        left(8),
      ],
      start: { x: 15.2, z: START_Z, heading: 0 },
      guide: [
        { x: 15.2, z: START_Z },
        { x: 15.2, z: -28 },
        { x: 16.4, z: -32.4 },
        { x: 22.5, z: -33.75 },
      ],
    },
  },
  {
    ...BASE,
    rules: [],
    id: '25.2',
    position: 2,
    title: 'Ухарч орох',
    task: 'Ногоон зайг өнгөрч зогсоод, ухрах араа (R) залгаж баруун тийш ухарч ор. Машины урд тал гарц руу харна.',
    law: {
      clause: '10.14',
      text: 'Бусдад саад учруулахааргүй газарт, аюулгүй байдлыг хангасан нөхцөлд ухрах үйлдэл хийхийг зөвшөөрнө.',
    },
    tiles: STREET,
    player: PLAYER,
    traffic: passing(2, 14, 30),
    parking: {
      ...square,
      tasks: [{ kind: 'park', into: [square.bays[3]], facing: 'out' }],
      parked: [
        right(1),
        right(2, true),
        right(4, true),
        right(5),
        right(8),
        left(0),
        left(2, true),
        left(5),
        left(6),
        left(9),
      ],
      start: { x: 16, z: START_Z, heading: 0 },
      guide: [
        { x: 16, z: START_Z },
        { x: 16, z: -30 },
        { x: 15.4, z: -35 },
        { x: 16.6, z: -30.2 },
        { x: 22.5, z: -28.75 },
      ],
    },
  },
  {
    ...BASE,
    rules: [],
    limitKmh: 30,
    id: '25.3',
    position: 3,
    title: 'Зэрэгцээ зогсоол',
    task: 'Ногоон зайн урд талын машинтай зэрэгцэж зогс. Дараа нь баруун тийш, дундаас нь зүүн тийш эргүүлж ухарч ор.',
    law: {
      clause: '14.2',
      text: 'Зорчих хэсгийн захыг дагуулан зогсоохдоо зөвхөн нэг эгнээгээр цувуулан байрлуулна.',
    },
    tiles: STREET,
    player: PLAYER,
    traffic: passing(1, 45),
    parking: {
      ...kerb,
      tasks: [{ kind: 'park', into: [kerb.bays[2]], facing: 'in' }],
      parked: [right(0), right(1), right(3), right(4)],
      start: { x: 1.75, z: 6, heading: 0 },
      guide: [
        { x: 1.75, z: 6 },
        { x: 1.9, z: -24.5 },
        { x: 4, z: -20.5 },
        { x: 4.75, z: -18.25 },
      ],
      trees: [],
    },
  },
  {
    ...BASE,
    rules: [],
    id: '25.4',
    position: 4,
    title: 'Ташуу зогсоол',
    task: 'Зай нь гарц руу налуу байна. Ногоон зайд урагшаа, зурааснуудтай зэрэгцэж ор.',
    law: {
      clause: '14.3',
      text: 'Зогсоолд байрлуулах хилийг тэмдэг, тэмдэглэлээр заасан байвал түүний дагуу байрлуулж зогсооно.',
    },
    tiles: STREET,
    player: PLAYER,
    traffic: passing(3, 12, 28),
    parking: {
      ...slanted,
      tasks: [{ kind: 'park', into: [slanted.bays[5]], facing: 'in' }],
      parked: [
        right(1),
        right(2),
        right(4),
        right(6),
        right(7),
        slantedLeft(0),
        slantedLeft(2),
        slantedLeft(3),
        slantedLeft(6),
      ],
      start: { x: slanted.aisleX - 1, z: START_Z, heading: 0 },
      guide: [
        { x: slanted.aisleX - 1, z: START_Z },
        { x: slanted.aisleX - 1, z: -31 },
        { x: slanted.aisleX + 0.6, z: -34 },
        { x: slanted.bays[5].x, z: slanted.bays[5].z },
      ],
    },
  },
];
