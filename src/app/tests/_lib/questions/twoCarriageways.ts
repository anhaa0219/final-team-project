import type { Question } from '@/app/tests/_lib/types';

// Видеоны 1.3-тай адил: тусгаарлах зурвастай зам
export const twoCarriageways: Question = {
  id: 'two-carriageways',
  question: 'Зурагт хэдэн зорчих хэсэгтэй замыг үзүүлсэн бэ?',
  options: ['Нэг', 'Хоёр', 'Дөрөв'],
  answer: 1,
  explanation:
    'Зорчих хэсэг нь замын тээврийн хэрэгсэл явахад зориулсан хэсэг. Замын голд ногоон тусгаарлах зурвас ' +
    'байгаа тул зам хоёр зорчих хэсэгт хуваагдсан. Тасархай шугам нь зорчих хэсгийг эгнээнд хуваадаг — ' +
    'эгнээ дөрөв боловч зорчих хэсэг хоёр.',
  tip: 'Тусгаарлах зурвас (ногоон, хашлагатай) = зорчих хэсгийг хуваана. Тасархай шугам = эгнээг хуваана.',
  rule: '1.2.21',
  topic: 1,
  camera: { pos: [5, 10, 60], look: [0, 0, 30] },
  loop: 10,
  marks: [
    { type: 'cover', z0: 11, z1: 110 },
    { type: 'median', x: 0, width: 2, z0: 14, z1: 110 },
    { type: 'dashed', x: -3.5, z0: 12, z1: 110 },
    { type: 'dashed', x: 3.5, z0: 12, z1: 110 },
  ],
  arrows: [
    {
      path: [
        [1.3, 30],
        [5.7, 30],
      ],
      color: '#2563eb',
      phase: 'answer',
    },
    {
      path: [
        [-1.3, 30],
        [-5.7, 30],
      ],
      color: '#2563eb',
      phase: 'answer',
    },
  ],
  actors: [
    {
      id: 'white',
      kind: 'car',
      carType: 'suv',
      color: '#f2f2f2',
      path: [
        [2.3, 46],
        [2.3, 0],
      ],
      speed: 5,
    },
    {
      id: 'blue',
      kind: 'car',
      carType: 'hatch',
      color: '#2f6fed',
      path: [
        [4.8, 60],
        [4.8, 0],
      ],
      speed: 6,
    },
    {
      id: 'red',
      kind: 'car',
      color: '#c0392b',
      path: [
        [-2.3, 14],
        [-2.3, 70],
      ],
      speed: 5,
    },
    {
      id: 'ped',
      kind: 'ped',
      color: '#16a085',
      path: [
        [-7.6, 44],
        [-7.6, 24],
      ],
      speed: 1.1,
    },
  ],
};
