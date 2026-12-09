import type { Question } from '@/app/tests/_lib/types';

// Видеоны 1.4-тэй адил: тэмдэглэгээгээр эгнээг тоолох
export const laneCount: Question = {
  id: 'lane-count',
  question: 'Зурагт хэдэн эгнээтэй замыг үзүүлсэн бэ?',
  options: ['Хоёр эгнээтэй', 'Гурван эгнээтэй', 'Дөрвөн эгнээтэй'],
  answer: 2,
  explanation:
    'Эгнээ гэдэг нь зорчих хэсгийг уртааш нь хуваасан, автомашин нэг эгнээгээр явахад хүрэлцэх өргөнтэй ' +
    'зурвас. Төвийн үргэлжилсэн шугам хоёр чиглэлийг тусгаарлаж, тал бүрт тасархай шугам нэг эгнээг хоёр ' +
    'хуваасан тул нийт дөрвөн эгнээтэй.',
  tip: 'Эгнээг тоолохдоо зөвхөн машин явах зурвасыг тоол — явган зам, зогсоолыг оруулахгүй.',
  rule: '11.1',
  topic: 1,
  camera: { pos: [-3, 11, 62], look: [0, 0, 30] },
  loop: 10,
  marks: [
    { type: 'cover', z0: 11, z1: 110 },
    { type: 'dashed', x: -3, z0: 12, z1: 110, flash: true },
    { type: 'solid', x: 0, z0: 12, z1: 110, flash: true },
    { type: 'dashed', x: 3, z0: 12, z1: 110, flash: true },
  ],
  arrows: [
    {
      path: [
        [1.5, 38],
        [1.5, 30],
      ],
      color: '#2563eb',
      phase: 'answer',
    },
    {
      path: [
        [4.5, 38],
        [4.5, 30],
      ],
      color: '#2563eb',
      phase: 'answer',
    },
    {
      path: [
        [-1.5, 30],
        [-1.5, 38],
      ],
      color: '#2563eb',
      phase: 'answer',
    },
    {
      path: [
        [-4.5, 30],
        [-4.5, 38],
      ],
      color: '#2563eb',
      phase: 'answer',
    },
  ],
  actors: [
    {
      id: 'truck',
      kind: 'car',
      carType: 'suv',
      color: '#e6e6e6',
      path: [
        [1.5, 52],
        [1.5, 2],
      ],
      speed: 4.5,
    },
    {
      id: 'red',
      kind: 'car',
      color: '#d62828',
      path: [
        [4.5, 44],
        [4.5, 0],
      ],
      speed: 5.5,
    },
    {
      id: 'blue',
      kind: 'car',
      carType: 'hatch',
      color: '#2f6fed',
      path: [
        [-1.5, 16],
        [-1.5, 70],
      ],
      speed: 5,
    },
    {
      id: 'gray',
      kind: 'car',
      color: '#7a828c',
      path: [
        [-4.5, 26],
        [-4.5, 72],
      ],
      speed: 4,
    },
    {
      id: 'ped',
      kind: 'ped',
      color: '#8e44ad',
      path: [
        [7.6, 20],
        [7.6, 40],
      ],
      speed: 1.2,
    },
  ],
};
