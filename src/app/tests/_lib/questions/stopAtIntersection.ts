import type { Question } from '@/app/tests/_lib/types';

// Бичлэгийн 13.33: уулзвар дээр зогсох
export const stopAtIntersection: Question = {
  id: 'stop-at-intersection',
  question: 'Зурагт үзүүлснээр уулзвар дээр зогсохыг зөвшөөрөх үү?',
  options: ['Зөвшөөрнө', 'Хориглоно', 'Зөвхөн хүн буулгах, суулгахын тулд түр зогсохыг зөвшөөрнө'],
  answer: 1,
  explanation:
    'Уулзвар, гарц дээр болон уулзварт 20 м, гарцад 10 м-ээс ойр зайд түр зогсохыг хориглоно. Хүн ' +
    'буулгах, суулгах нь ч түр зогсолт тул энд хийж болохгүй. Улаан машин уулзварыг нэвтэрч, 20 м-ээс ' +
    'цааш баруун захад шахаж зогсох ёстой.',
  tip: 'Уулзвар дээр болон түүнээс 20 м дотор — түр ч зогсохгүй.',
  rule: '14.8',
  topic: 13,
  camera: { pos: [-3, 14, 32], look: [2, 0, -8] },
  loop: 10,
  arrows: [
    {
      path: [
        [4.5, 2],
        [4.5, -28],
      ],
      color: '#1f9d55',
      phase: 'answer',
    },
  ],
  actors: [
    {
      id: 'red',
      kind: 'car',
      color: '#d62828',
      signal: 'hazard',
      path: [
        [4.5, 40],
        [4.5, 2],
      ],
      speed: 6,
      answer: {
        path: [
          [4.5, 2],
          [4.5, -30],
        ],
        speed: 5,
        signal: 'hazard',
      },
    },
    {
      id: 'side',
      kind: 'car',
      carType: 'hatch',
      color: '#2f6fed',
      path: [
        [-40, 1.5],
        [-9, 1.5],
      ],
      speed: 6,
      answer: {
        path: [
          [-9, 1.5],
          [60, 1.5],
        ],
        speed: 6,
        delay: 2.5,
      },
    },
  ],
};
