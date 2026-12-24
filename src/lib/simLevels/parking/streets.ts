// 25.9, 25.10, 25.12, 25.13: along the kerb of a busy street, into a garage, and a whole outing.
import type { SimLevel } from '../types';
import { BASE, passing, PLAYER, START_Z, STREET } from './base';
import { carPark, kerbSpaces } from './lots';
import { garageRow, WAY_OUT } from './places';
import type { PasserDef } from './types';

const OUTING_LIMIT_S = 420;
const tight = kerbSpaces(-2, 5, 5.9);
const kerb = kerbSpaces(-2, 5);
const OPEN_GARAGE = 4;
const garages = garageRow(OPEN_GARAGE);
const shop = carPark(Math.PI / 2, -37.5);
const office = kerbSpaces(-46, 4); // past the zebra at z = -40
const OFFICE_BAY = 2;
const at = (i: number, noseOut = false) => ({ bay: i, noseOut });
const shopLeft = (i: number, noseOut = false) => at(shop.perRow + i, noseOut);
const officeBay = (i: number) => at(shop.bays.length + i);

/** A car coming up the street from behind, on the player's side. */
const comesFromBehind = (delayS: number): PasserDef => ({
  kind: 'car',
  path: [
    { x: 1.75, z: 58 },
    { x: 1.75, z: -98 },
  ],
  kmh: 35,
  delayS,
});

export const STREET_LEVELS: SimLevel[] = [
  {
    ...BASE,
    rules: [],
    limitKmh: 30,
    id: '25.9',
    position: 9,
    title: 'Гудамжны бариу зай',
    task: 'Зай нь машинаас метр хагасаар л урт. Урд талын машинтай зэрэгцэж зогсоод, баруун тийш, дараа нь зүүн тийш эргүүлж ухарч ор. Хэд хэдэн удаа засаж болно.',
    law: {
      clause: '14.2',
      text: 'Зорчих хэсгийн захыг дагуулан зогсоохдоо зөвхөн нэг эгнээгээр цувуулан байрлуулна.',
    },
    tiles: STREET,
    player: PLAYER,
    traffic: passing(1, 12, 40),
    parking: {
      ...tight,
      tasks: [{ kind: 'park', into: [tight.bays[2]], facing: 'in' }],
      parked: [at(0), at(1), at(3), at(4)],
      start: { x: 1.75, z: 6, heading: 0 },
      guide: [
        { x: 1.75, z: 6 },
        { x: 1.9, z: -23 },
        { x: 4, z: -19 },
        { x: 4.75, z: -16.75 },
      ],
      trees: [],
    },
  },
  {
    ...BASE,
    rules: [],
    limitKmh: 30,
    id: '25.10',
    position: 10,
    title: 'Замын захаас хөдлөх',
    task: 'Урд, хойноо машинтай байна. Зүүн дохио асааж, зүүн толиндоо араас ирэх машиныг хар. Машинууд өнгөрсний дараа гарч, урд байгаа ногоон хэсэгт хүр.',
    law: {
      clause: '10.2',
      text: 'Жолооч хөдөлгөөн эхлэхдээ бусад оролцогчдод зам тавьж өгнө.',
    },
    tiles: STREET,
    player: PLAYER,
    traffic: passing(6, 22),
    parking: {
      ...kerb,
      tasks: [{ kind: 'leave', to: { x: 1.75, z: -52, heading: 0, width: 3.3, length: 7 } }],
      parked: [at(0), at(1), at(3), at(4)],
      passers: [0, 3.5, 9, 13].map(comesFromBehind),
      start: { ...kerb.bays[2], z: kerb.bays[2].z + 0.3 },
      guide: [
        { x: 4.75, z: -18.25 },
        { x: 4.3, z: -20 },
        { x: 2, z: -26 },
        { x: 1.75, z: -31 },
        { x: 1.75, z: -52 },
      ],
      trees: [],
    },
  },
  {
    ...BASE,
    rules: [],
    id: '25.12',
    position: 12,
    title: 'Гражид оруулах',
    task: 'Граж машинаас арай л өргөн. Онгорхой гражийн өмнө зүүн талаа барьж зай ав, хаалганы голд тэгшилж байгаад удаан ор.',
    law: {
      clause: '10.1',
      text: 'Жолооч хөдөлгөөн эхлэхийн өмнө зам, орчны байдлыг биеэр шалгаж, чиг өөрчлөх, байр эзлэх, зогсохдоо аюул, осол үүсгэхгүй байна.',
    },
    tiles: STREET,
    player: PLAYER,
    traffic: passing(2, 17),
    parking: {
      ...garages,
      tasks: [{ kind: 'park', into: [garages.bays[OPEN_GARAGE]], facing: 'any' }],
      parked: [],
      start: { x: 13, z: START_Z, heading: 0 },
      guide: [
        { x: 13, z: START_Z },
        { x: 10, z: -28 },
        { x: 11.4, z: -33 },
        { x: 19.3, z: -34.4 },
      ],
    },
  },
  {
    ...BASE,
    rules: [],
    limitKmh: 30,
    timeLimitS: OUTING_LIMIT_S,
    id: '25.13',
    position: 13,
    title: 'Дэлгүүр ороод ажилдаа',
    task: 'Гурван даалгавар дараалан: 1) дэлгүүрийн зогсоолд урагшаа ор, 2) ухарч гараад гарц хүртэл яв, 3) баруун тийш замд гарч, гарцын цаана замын захад зэрэгцээ тавь.',
    law: {
      clause: '10.1',
      text: 'Жолооч хөдөлгөөн эхлэх, чиг өөрчлөх, байр эзлэх, зогсохдоо аюул, осол үүсгэхгүй байх бүх нөхцөлийг хангана.',
    },
    tiles: STREET,
    player: PLAYER,
    traffic: passing(5, 30, 70),
    parking: {
      asphalt: [...shop.asphalt, ...office.asphalt],
      bays: [...shop.bays, ...office.bays],
      trees: shop.trees,
      tasks: [
        { kind: 'park', into: [shop.bays[3]], facing: 'in' },
        { kind: 'leave', to: WAY_OUT },
        { kind: 'park', into: [office.bays[OFFICE_BAY]], facing: 'in' },
      ],
      parked: [
        at(1),
        at(2, true),
        at(4),
        at(6),
        shopLeft(1),
        shopLeft(4),
        shopLeft(5, true),
        officeBay(0),
        officeBay(1),
        officeBay(3),
      ],
      start: { x: 15.2, z: START_Z, heading: 0 },
      guide: [
        { x: 15.2, z: START_Z },
        { x: 15.2, z: -23.5 },
        { x: 16.6, z: -27.4 },
        { x: 22, z: -28.75 },
        { x: 15.6, z: -29.6 },
        { x: 14.8, z: -19 },
        { x: 12, z: -16 },
        { x: 4.5, z: -16 },
        { x: 1.9, z: -20 },
        { x: 1.9, z: -69 },
        { x: 4.75, z: -62.25 },
      ],
    },
  },
];
