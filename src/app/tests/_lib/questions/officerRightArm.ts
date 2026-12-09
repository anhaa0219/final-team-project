import type { Question } from '@/app/tests/_lib/types';

export const officerRightArm: Question = {
  id: 'officer-right-arm',
  question: 'Таныг аль чигт явахыг хориглох вэ?',
  options: [
    'Бүх чигт',
    'Зөвхөн зүүн гар тийш болон буцаж эргэх чигт',
    'Баруун гар тийш эргэхээс бусад чигт',
  ],
  answer: 2,
  explanation:
    'Зохицуулагчийн дохио гэрлэн дохио ба тэмдгээс давуу үйлчилнэ. Зохицуулагч баруун гараа урагш ' +
    'сунгасан үед түүний ЦЭЭЖНИЙ талаас ирж буй жолооч зөвхөн баруун тийш эргэж болно. Ногоон гэрэл ' +
    'асаж, «Шулуун болон баруун тийш» тэмдэг байгаа ч шулуун, зүүн тийш, буцаж эргэхийг хориглоно.',
  tip: 'Зохицуулагч > гэрлэн дохио > тэмдэг. Баруун гар урагш: цээжний талаас зөвхөн баруун тийш.',
  rule: '8.14',
  topic: 7,
  camera: { driver: 'me' },
  light: { ns: 'green', ew: 'red' },
  officer: { x: 0.2, z: 2.5 },
  signs: [{ type: 'straightRight', x: 7, z: 5.6, face: 'south' }],
  arrows: [
    { path: [[3, 9.5], { q: [3, 3], to: [9, 3] }, [13, 3]], color: '#1f9d55', phase: 'answer' },
    {
      path: [
        [3, 9.5],
        [3, -9],
      ],
      color: '#d64532',
      phase: 'answer',
    },
    {
      path: [[3, 9.5], { q: [3, -3], to: [-4, -3] }, [-10, -3]],
      color: '#d64532',
      phase: 'answer',
    },
  ],
  actors: [
    {
      id: 'me',
      kind: 'car',
      color: '#c9ccd1',
      path: [
        [3, 12.6],
        [3, 11.6],
      ],
      answer: {
        path: [[3, 12.6], [3, 9], { q: [3, 3], to: [9, 3] }, [45, 3]],
        speed: 4.5,
        delay: 2.5,
        signal: 'right',
      },
    },
    {
      id: 'oncoming',
      kind: 'car',
      color: '#d62828',
      path: [
        [-3, -13],
        [-3, -12],
      ],
    },
    {
      id: 'side',
      kind: 'car',
      carType: 'hatch',
      color: '#b3261e',
      path: [
        [13, -3],
        [12, -3],
      ],
    },
  ],
};
