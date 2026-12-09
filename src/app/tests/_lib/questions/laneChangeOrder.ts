import type { MarkDef, Question } from '@/app/tests/_lib/types';

// Нэг чиглэлд гурван эгнээтэй зам (өмнөд хэсэг)
export const THREE_LANES: MarkDef[] = [
  { type: 'cover', z0: 11, z1: 110 },
  { type: 'dashed', x: -2, z0: 12, z1: 110 },
  { type: 'dashed', x: 2, z0: 12, z1: 110 },
];

export const laneChangeOrder: Question = {
  id: 'lane-change-order',
  question: 'Тээврийн хэрэгслүүдийн харилцан байраа солих дарааллыг заана уу?',
  options: ['Б, А, В', 'В, Б, А', 'Б, В, А', 'А, Б, В'],
  answer: 2,
  explanation:
    'Б эгнээгээ солихгүй шулуун явж байгаа тул хэнд ч зам тавихгүй — хамгийн түрүүнд явна. В ба А зэрэг ' +
    'эгнээ солих үед ЗҮҮН талын машин БАРУУН талынхаа машинд зам тавина. А нь В-гийн зүүн талд байгаа ' +
    'тул В түрүүлж, А хамгийн сүүлд эгнээгээ сольно.',
  tip: 'Зэрэг эгнээ солих үед зүүн талынх нь баруун талынхаа машинд зам тавина.',
  rule: '10.4',
  topic: 9,
  camera: { pos: [-5, 10, 60], look: [0, 0, 28] },
  marks: THREE_LANES,
  arrows: [
    {
      path: [[-4, 40], [-4, 36], { q: [-4, 28], to: [0, 26] }, { q: [4, 24], to: [4, 17] }],
      color: '#111111',
      phase: 'situation',
    },
    {
      path: [
        [0, 37],
        [0, 17],
      ],
      color: '#111111',
      phase: 'situation',
    },
    {
      path: [[4, 34], [4, 31], { q: [4, 25], to: [0, 23] }, { q: [-4, 21], to: [-4, 15] }],
      color: '#111111',
      phase: 'situation',
    },
  ],
  actors: [
    {
      id: 'A',
      kind: 'car',
      carType: 'suv',
      color: '#f2f2f2',
      label: 'А',
      signal: 'right',
      path: [
        [-4, 45],
        [-4, 44],
      ],
      answer: {
        path: [[-4, 45], [-4, 36], { q: [-4, 28], to: [0, 26] }, { q: [4, 24], to: [4, 12] }],
        speed: 4,
        delay: 6.5,
      },
    },
    {
      id: 'B',
      kind: 'car',
      color: '#d62828',
      label: 'Б',
      path: [
        [0, 42],
        [0, 41],
      ],
      answer: {
        path: [
          [0, 42],
          [0, 4],
        ],
        speed: 4.5,
        delay: 0.5,
      },
    },
    {
      id: 'V',
      kind: 'car',
      carType: 'suv',
      color: '#e8dca8',
      label: 'В',
      signal: 'left',
      path: [
        [4, 39],
        [4, 38],
      ],
      answer: {
        path: [[4, 39], [4, 31], { q: [4, 25], to: [0, 23] }, { q: [-4, 21], to: [-4, 11] }],
        speed: 4,
        delay: 3,
      },
    },
  ],
};
