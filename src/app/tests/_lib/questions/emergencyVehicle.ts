import { THREE_LANES } from '@/app/tests/_lib/questions/laneChangeOrder';
import type { Question } from '@/app/tests/_lib/types';

export const emergencyVehicle: Question = {
  id: 'emergency-vehicle',
  question:
    'Тусгай дуут болон гэрлэн дохио ажиллуулсан автомашин ойртон ирж яваа энэ тохиолдолд суудлын ' +
    'автомашины жолооч ямар үүрэг хүлээх вэ?',
  options: [
    'Баруун гар талын эгнээнд шилжиж, чөлөөтэй зорчих боломжийг хангах',
    'Баруун гар талын эгнээнд шилжиж, зогсож өнгөрүүлэх',
  ],
  answer: 0,
  explanation:
    'Цэнхэр, улаан гэрэл ба тусгай дуут дохио ажиллуулсан машин ойртоход жолооч түүнд саадгүй зорчих ' +
    'боломжийг хангах үүрэгтэй: баруун эгнээ рүү шилжиж, замаа чөлөөлнө. Заавал зогсох шаардлагагүй — ' +
    'хурдаа тохируулан үргэлжлүүлэн явж болно.',
  tip: 'Сирен сонсогдвол: толиндоо хар → дохио өг → баруун тийш шилжиж замаа чөлөөл.',
  rule: '4.4',
  topic: 4,
  camera: { pos: [-4, 5, 68], look: [1, 0, 34] },
  loop: 3.4,
  marks: THREE_LANES,
  actors: [
    {
      id: 'me',
      kind: 'car',
      color: '#f4f4f4',
      path: [
        [0, 42],
        [0, -30],
      ],
      speed: 6,
      answer: {
        path: [[0, 42], [0, 37], { q: [0, 30], to: [4, 25] }, [4, -30]],
        speed: 5.5,
        signal: 'right',
      },
    },
    {
      id: 'police',
      kind: 'police',
      carType: 'suv',
      color: '#1f2f6b',
      path: [
        [0, 74],
        [0, -60],
      ],
      speed: 11.5,
      answer: {
        path: [
          [-0.3, 74],
          [-0.3, -60],
        ],
        speed: 12.5,
        delay: 0.4,
      },
    },
    {
      id: 'mother',
      kind: 'ped',
      color: '#2e8b8b',
      stroller: true,
      path: [
        [7.6, 46],
        [7.6, 20],
      ],
      speed: 1.1,
    },
  ],
};
