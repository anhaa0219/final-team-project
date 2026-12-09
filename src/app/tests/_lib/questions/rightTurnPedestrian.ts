import type { Question } from '@/app/tests/_lib/types';

// Бичлэгийн 9.17: баруун тийш эргэхдээ явган зорчигчид зам тавьж өгөх
export const rightTurnPedestrian: Question = {
  id: 'right-turn-pedestrian',
  question:
    'Та уулзвараар баруун гар тийш эргэхдээ явган хүний гарцаар хөндлөн гарч яваа явган зорчигчид зам ' +
    'тавьж өгөх үүрэгтэй юу?',
  options: ['Тийм', 'Үгүй'],
  answer: 0,
  explanation:
    'Жолооч уулзвараар баруун, зүүн гар тийш эргэхдээ орох гэж буй хөндлөн замын зорчих хэсгийг явган ' +
    'хүний гарцаар хөндлөн гарч яваа явган зорчигчид зам тавьж өгнө. Ногоон гэрэл асаж байсан ч явган ' +
    'зорчигч гарцыг бүрэн гартал хүлээгээд эргэнэ.',
  tip: 'Эргэхдээ гарц руу хар: хүн явж байвал зогсоод өнгөрөө.',
  rule: '15.1',
  topic: 9,
  camera: { driver: 'me' },
  light: { ns: 'green', ew: 'red' },
  arrows: [
    {
      path: [[4.5, 10], { q: [4.5, 4.5], to: [10, 4.5] }, [14, 4.5]],
      color: '#1f9d55',
      phase: 'answer',
    },
  ],
  actors: [
    {
      id: 'me',
      kind: 'car',
      color: '#c9ccd1',
      signal: 'right',
      path: [
        [4.5, 22],
        [4.5, 11],
      ],
      speed: 4,
      answer: {
        path: [[4.5, 11], [4.5, 9], { q: [4.5, 4.5], to: [9, 4.5] }, [45, 4.5]],
        speed: 4,
        delay: 6,
        signal: 'right',
      },
    },
    {
      id: 'ped',
      kind: 'ped',
      color: '#8e44ad',
      path: [
        [7.7, -4],
        [7.7, 9],
      ],
      speed: 1.4,
    },
    {
      id: 'oncoming',
      kind: 'car',
      color: '#d62828',
      path: [
        [-3, -40],
        [-3, 40],
      ],
      speed: 6,
    },
  ],
};
