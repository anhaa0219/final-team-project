// Бүлэг 5 — "Тойрог хөдөлгөөн" тэмдэг, шороон замаас "Тэгш эрхт замын огтлолцол" тэмдэгтэй уулзварт.
import { comes } from '../actors';
import { REASON } from '../common';
import { plus, signAt, tee, withRows } from '../tiles';
import type { SimLevel } from '../types';

const BASE = { chapter: 5, limitKmh: 60 } as const;

export const JUNCTION_SIGNS: SimLevel[] = [
  {
    ...BASE,
    id: '5.35',
    position: 35,
    title: 'Тойргийг сумны дагуу',
    task: '"Тойрог хөдөлгөөн" тэмдэгтэй тойрогт буцаж эргэнэ. Арлын өмнүүр богино замаар бүү эргэ: тойргийг сумны дагуу (цагийн зүүний эсрэг) тойроод ирсэн замаараа буц.',
    law: {
      clause: null,
      text: '«Тойрог хөдөлгөөн» тэмдэг тойргийг зөвхөн сумны чиглэлд, цагийн зүүний эсрэг тойрч явахыг шаардана. Тойргийн оронд богино замаар эргэх, буцаж эргэхийг хориглоно.',
    },
    tiles: plus(2, { control: 'none', round: true }),
    player: { at: [0, 0], dir: 'n', turns: ['uturn'] },
    rules: [],
    flaw: 'againstRing',
    flawReason: REASON.againstRing,
    questions: ['5.73', '5.74'],
  },
  {
    ...BASE,
    id: '5.36',
    position: 36,
    title: 'Шороон замаас тэгш эрхт уулзварт',
    task: 'Та шороон замаар явна. Хучилттай замтай нийлэх уулзварт "Тэгш эрхт замын огтлолцол" тэмдэг байна: хучилтаас үл хамааран тэгш эрхт уулзварын журмаар баруун талаас ирж буй машинд зам тавиад зүүн тийш эргэ.',
    law: {
      clause: null,
      text: 'Тэмдэг байгаа бол хучилтын төрлөөс илүү тэмдгийг баримтална. Тэгш эрхт уулзварт баруун гар талаас ойртож буй тээврийн хэрэгсэлд зам тавина.',
    },
    tiles: signAt(
      signAt(
        signAt(
          withRows(tee(2, { control: 'none' }, 'n'), [0, 1], { surface: 'dirt' }),
          [0, 1],
          [{ type: 'equalCross', dir: 'n' }],
        ),
        [1, 2],
        [{ type: 'equalCross', dir: 'w' }],
      ),
      [-1, 2],
      [{ type: 'equalCross', dir: 'e' }],
    ),
    player: { at: [0, 0], dir: 'n', turns: ['left'] },
    traffic: [comes('right', 'right', 30)],
    rules: ['yieldVehicle'],
    flaw: 'noYield',
    flawReason: REASON.yieldCar,
    questions: ['5.4'],
  },
];
