import type { Question } from '@/app/tests/_lib/types';

// Бичлэгийн 10.7: ачааны машиныг эсрэг урсгал сөрж гүйцэж түрүүлэх
export const truckOvertake: Question = {
  id: 'truck-overtake',
  question: 'Гүйцэж түрүүлэх зорилгоор эсрэг урсгал сөрөхийг зөвшөөрөх үү?',
  options: ['Зөвшөөрнө', 'Хориглоно'],
  answer: 1,
  explanation:
    'Эсрэг хөдөлгөөнтэй дөрөв буюу түүнээс олон эгнээгээр зорчдог замд эсрэг урсгал сөрөхийг ' +
    'хориглоно. Энэ зам нэг чигтээ хоёр, нийт дөрвөн эгнээтэй тул ачааны машиныг зөвхөн өөрийн чигийн ' +
    'баруун эгнээгээр гүйцэх боломжтой.',
  tip: 'Хоёр эгнээтэй замд л гүйцэж түрүүлэхдээ эсрэг урсгал руу гарч болно. Дөрөв ба түүнээс дээш — хэзээ ч үгүй.',
  rule: '11.5',
  topic: 10,
  camera: { driver: 'me' },
  loop: 8,
  light: { ns: 'green', ew: 'red' },
  arrows: [
    {
      path: [[1.5, 47], { q: [1.5, 43], to: [-1.5, 39] }, [-1.5, 28]],
      color: '#111111',
      phase: 'situation',
    },
    {
      path: [[1.5, 47], { q: [1.5, 43], to: [-1.5, 39] }, [-1.5, 28]],
      color: '#d64532',
      phase: 'answer',
    },
    {
      path: [[1.5, 47], { q: [1.5, 43], to: [4.5, 39] }, [4.5, 28]],
      color: '#1f9d55',
      phase: 'answer',
    },
  ],
  actors: [
    {
      id: 'me',
      kind: 'car',
      color: '#c9ccd1',
      path: [
        [1.5, 70],
        [1.5, 53],
      ],
      speed: 6,
      answer: {
        path: [[1.5, 53], [1.5, 50], { q: [1.5, 44], to: [4.5, 40] }, [4.5, -40]],
        speed: 6,
        signal: 'right',
      },
    },
    {
      id: 'truck',
      kind: 'car',
      carType: 'truck',
      color: '#2f6fed',
      path: [
        [1.5, 46],
        [1.5, 30],
      ],
      speed: 2.2,
      answer: {
        path: [
          [1.5, 40],
          [1.5, -30],
        ],
        speed: 2.5,
      },
    },
    {
      id: 'oncoming',
      kind: 'car',
      carType: 'suv',
      color: '#d62828',
      path: [
        [-1.5, -20],
        [-1.5, 90],
      ],
      speed: 7,
    },
    {
      id: 'ped',
      kind: 'ped',
      color: '#2c3e50',
      path: [
        [7.6, 30],
        [7.6, 50],
      ],
      speed: 1.2,
    },
  ],
};
