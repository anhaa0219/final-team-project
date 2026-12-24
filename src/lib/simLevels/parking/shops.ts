// 25.5–25.8, 25.11: parking as it happens at home and at the shops.
import type { SimLevel } from '../types';
import { BASE, passing, PLAYER, START_Z, STREET } from './base';
import { carPark } from './lots';
import { coveredPark, WAY_OUT, yard } from './places';
import type { PasserDef, Spot } from './types';

const home = yard();
const shop = carPark(Math.PI / 2);
const small = carPark(Math.PI / 2, -37.5);
const covered = coveredPark();
const at = (i: number, noseOut = false) => ({ bay: i, noseOut });
const leftOf =
  (perRow: number) =>
  (i: number, noseOut = false) =>
    at(perRow + i, noseOut);
const shopLeft = leftOf(shop.perRow);
const smallLeft = leftOf(small.perRow);
const coveredLeft = leftOf(covered.perRow);

/** From the far end of the aisle to the street and away north. */
const drivesOut = (delayS: number): PasserDef => ({
  kind: 'car',
  path: [
    { x: 14.9, z: -46.5 },
    { x: 14.9, z: -17 },
    { x: 13.8, z: -15.4 },
    { x: 4.2, z: -15.4 },
    { x: 1.75, z: -17.5 },
    { x: 1.75, z: -98 },
  ],
  kmh: 12,
  delayS,
});
const walks = (delayS: number, ...path: Spot[]): PasserDef => ({
  kind: 'person',
  path,
  kmh: 4.5,
  delayS,
});

const FREE_SMALL = small.perRow + 4;
const DISABLED = 'Энэ зай хөгжлийн бэрхшээлтэй иргэнд зориулагдсан.';

export const SHOP_LEVELS: SimLevel[] = [
  {
    ...BASE,
    rules: [],
    id: '25.5',
    position: 5,
    title: 'Байрны гадаа зогсох',
    task: 'Байрны гадаа зураас байхгүй, гарц нарийн. Хоёр машины дундах сул зайд урагшаа эсвэл ухарч ор. Хашаанд хүн явж байгаа тул удаан яв.',
    law: {
      clause: '19.1',
      text: 'Хорооллын дотор явган зорчигч давуу эрхтэй зорчино. Машинаа бусдын гарах замыг хаахгүй тавина (14.8.и).',
    },
    tiles: STREET,
    player: PLAYER,
    traffic: passing(2, 16),
    parking: {
      ...home,
      tasks: [{ kind: 'park', into: [home.bays[5]], facing: 'any' }],
      parked: [
        at(0),
        at(1, true),
        at(2),
        { ...at(4), turnDeg: -2 },
        { ...at(6, true), turnDeg: 2 },
        at(7),
      ],
      passers: [
        walks(1, { x: 9.2, z: -44 }, { x: 9.2, z: -20 }, { x: 7.4, z: -17.5 }, { x: 5.2, z: 10 }),
      ],
      start: { x: 11.4, z: START_Z, heading: 0 },
      guide: [
        { x: 11.4, z: START_Z },
        { x: 9.8, z: -28 },
        { x: 10.8, z: -32.6 },
        { x: 16.5, z: -34.3 },
      ],
    },
  },
  {
    ...BASE,
    rules: [],
    id: '25.6',
    position: 6,
    title: 'Зогсоолоос ухарч гарах',
    task: 'Ухрах араа (R) залга. Ард чинь машин, хүн өнгөрч дуустал хүлээ, дараа нь удаан ухарч гараад гарц хүртэл яв.',
    law: {
      clause: '10.14',
      text: 'Бусдад саад учруулахааргүй газарт, аюулгүй байдлыг хангасан нөхцөлд ухрах үйлдэл хийхийг зөвшөөрнө.',
    },
    tiles: STREET,
    player: PLAYER,
    traffic: passing(1, 20),
    parking: {
      ...shop,
      tasks: [{ kind: 'leave', to: WAY_OUT }],
      parked: [
        at(1),
        at(3),
        at(4, true),
        at(6),
        at(8),
        shopLeft(1),
        shopLeft(2),
        shopLeft(5),
        shopLeft(8),
      ],
      passers: [
        drivesOut(0.5),
        walks(
          3,
          { x: 18.9, z: -45 },
          { x: 18.9, z: -15 },
          { x: 15, z: -13.4 },
          { x: 5.4, z: -13.4 },
          { x: 5.4, z: 20 },
        ),
      ],
      start: { ...shop.bays[5] },
      guide: [
        { x: 22.5, z: -33.75 },
        { x: 17.5, z: -34.6 },
        { x: 16, z: -38 },
        { x: 15.4, z: -19 },
        { x: 12.5, z: -15.9 },
        { x: 6, z: -16 },
      ],
    },
  },
  {
    ...BASE,
    rules: [],
    id: '25.7',
    position: 7,
    title: 'Дэлгүүрт сул зай олох',
    task: 'Хаана зогсохыг өөрөө ол. Хөгжлийн бэрхшээлтэй иргэний зай (цэнхэр), судалтай хэсэг дээр зогсож болохгүй. Урагшаа, ухарч аль нь ч болно.',
    law: {
      clause: null,
      text: 'Цэнхэр тэмдэгтэй зай тэргэнцэртэй хүнд машинаасаа буух өргөн зай өгдөг. Судалтай хэсэг нь гарц, хаалгыг чөлөөтэй байлгана.',
    },
    tiles: STREET,
    player: PLAYER,
    traffic: passing(4, 18, 33),
    parking: {
      ...small,
      tasks: [{ kind: 'park', into: [small.bays[FREE_SMALL]], facing: 'any', isHidden: true }],
      parked: [
        at(2),
        at(3, true),
        at(4),
        at(5),
        at(6),
        smallLeft(1),
        smallLeft(2),
        smallLeft(3, true),
        smallLeft(5),
        smallLeft(6),
      ],
      banned: [
        { bay: 0, look: 'disabled', reason: DISABLED },
        { bay: 1, look: 'disabled', reason: DISABLED },
        { bay: small.perRow, look: 'hatched', reason: 'Судалтай хэсэг дээр зогсож болохгүй.' },
      ],
      passers: [
        walks(
          2,
          { x: 19.2, z: -39 },
          { x: 19.2, z: -15 },
          { x: 15, z: -13.4 },
          { x: 5.4, z: -13.4 },
          { x: 5.4, z: 20 },
        ),
      ],
      start: { x: 16.5, z: START_Z, heading: 0 },
      guide: [
        { x: 16.5, z: START_Z },
        { x: 16.5, z: -26 },
      ],
    },
  },
  {
    ...BASE,
    rules: [],
    id: '25.8',
    position: 8,
    title: 'Муу тавьсан машины хажууд',
    task: 'Хажуугийн машин зураасаа давсан тул зай нарийн. Нөгөө тал руугаа шахаж, өөрөө зураас дотроо багт.',
    law: {
      clause: '14.3',
      text: 'Зогсоолд байрлуулах хилийг тэмдэглэлээр заасан байвал дагуу нь зогсооно. Зураас давбал хажуугийн хүн орж, хаалгаа онгойлгож чадахгүй.',
    },
    tiles: STREET,
    player: PLAYER,
    traffic: passing(3, 15, 29),
    parking: {
      ...shop,
      tasks: [{ kind: 'park', into: [shop.bays[4]], facing: 'any' }],
      parked: [
        at(1),
        at(2, true),
        at(3),
        { ...at(5), shiftM: -0.5, turnDeg: -3 },
        at(7),
        at(8, true),
        shopLeft(2),
        shopLeft(3),
        shopLeft(6, true),
        shopLeft(7),
      ],
      start: { x: 15.2, z: START_Z, heading: 0 },
      guide: [
        { x: 15.2, z: START_Z },
        { x: 14.6, z: -25.5 },
        { x: 16, z: -29.8 },
        { x: 22.5, z: -31 },
      ],
    },
  },
  {
    ...BASE,
    rules: [],
    id: '25.11',
    position: 11,
    title: 'Баганатай битүү зогсоол',
    task: 'Худалдааны төвийн битүү зогсоол: багана, хана ойрхон. Ногоон зайг өнгөрч зогсоод ухарч ор. Багана толинд харагдахгүй байж болох тул дээрээс харсан зургаа ажигла.',
    law: {
      clause: '10.14',
      text: 'Бусдад саад учруулахааргүй газарт, аюулгүй байдлыг хангасан нөхцөлд ухрах үйлдэл хийхийг зөвшөөрнө.',
    },
    tiles: STREET,
    player: PLAYER,
    traffic: passing(3, 21),
    parking: {
      ...covered,
      isRoom: true,
      tasks: [{ kind: 'park', into: [covered.bays[3]], facing: 'out' }],
      parked: [
        at(0),
        at(1),
        at(4, true),
        at(5),
        at(7),
        coveredLeft(1),
        coveredLeft(2, true),
        coveredLeft(4),
        coveredLeft(6),
        coveredLeft(7),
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
];
