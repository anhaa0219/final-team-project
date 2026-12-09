import type { Question } from '@/app/tests/_lib/types';

// Бичлэгийн 14.12: ногоон гэрлээр зүүн тийш эргэхэд өөдөөс баруун тийш эргэх ачааны машин
export const truckLeftTurn: Question = {
  id: 'truck-left-turn',
  question: 'Та зүүн гар тийш эргэхдээ ачааны автомашинд зам тавьж өгөх үүрэгтэй юу?',
  options: ['Тийм', 'Үгүй'],
  answer: 0,
  explanation:
    'Жолооч ногоон гэрэл дохиогоор зүүн гар тийш буюу буцаж эргэхдээ уулзварт ороод, өөдөөс чигээрээ ' +
    'яваа болон баруун гар тийш эргэх тээврийн хэрэгсэлд зам тавьж өгнө. Ачааны машин өөдөөс ирж баруун ' +
    'тийш эргэж байгаа тул түүнийг өнгөрөөгөөд эргэнэ.',
  tip: 'Зүүн тийш эргэх нь хамгийн сүүлд: өөдөөс шулуун ба баруун тийш эргэх бүгдийг өнгөрөө.',
  rule: '15.4',
  topic: 14,
  camera: { driver: 'me' },
  light: { ns: 'green', ew: 'red' },
  arrows: [
    {
      path: [[1.5, 4], { q: [1.5, -1.5], to: [-5, -1.5] }, [-12, -1.5]],
      color: '#1f9d55',
      phase: 'answer',
    },
  ],
  actors: [
    {
      id: 'me',
      kind: 'car',
      color: '#e8e8e8',
      signal: 'left',
      path: [
        [1.5, 24],
        [1.5, 4],
      ],
      speed: 4.5,
      answer: {
        path: [[1.5, 4], { q: [1.5, -1.5], to: [-5, -1.5] }, [-50, -1.5]],
        speed: 4,
        delay: 5,
        signal: 'left',
      },
    },
    {
      id: 'truck',
      kind: 'car',
      carType: 'truck',
      color: '#1f8fbf',
      signal: 'right',
      path: [
        [-4.5, -45],
        [-4.5, -13],
      ],
      speed: 5,
      answer: {
        path: [[-4.5, -13], [-4.5, -9], { q: [-4.5, -4.5], to: [-10, -4.5] }, [-60, -4.5]],
        speed: 4,
        signal: 'right',
      },
    },
    {
      id: 'ped',
      kind: 'ped',
      color: '#6d4c41',
      path: [
        [-7.6, -30],
        [-7.6, -12],
      ],
      speed: 1.2,
    },
  ],
};
