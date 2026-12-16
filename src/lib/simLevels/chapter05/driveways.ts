// Бүлэг 5 — чиглэлийн тэмдэг ба зэргэлдээх нутаг дэвсгэр: тэмдэг хаана үйлчлэх, хашаа руу эргэх.
import { REASON } from '../common';
import { withDriveway } from '../driveways';
import { plus, signAt } from '../tiles';
import type { SimLevel, Tile, TileSign } from '../types';

const BASE = { chapter: 5, limitKmh: 60 } as const;
const FUEL: TileSign = { type: 'fuel', dir: 'n' };
const SCOPE_LAW =
  'Уулзварын өмнө байрласан чиглэлийн тэмдэг тухайн уулзварт л үйлчилнэ. Уулзварын цаана, замын хэсгийн эхэнд байрласан тэмдэг дараагийн уулзвар хүртэл үйлчилж, тэр хэсэгт зүүн тийш эргэхийг ч хориглоно. Чиглэлийн тэмдэг хашаа, байгууламж руу баруун тийш эргэхийг хориглохгүй.';

/** The usual junction at row 2 with arms 3 tiles long, and a driveway on `side` at row 4. */
function junctionThenDriveway(side: 'left' | 'right'): Tile[] {
  return withDriveway(plus(2, { control: 'none' }, { arm: 3 }), 4, side);
}

export const DRIVEWAYS: SimLevel[] = [
  {
    ...BASE,
    id: '5.32',
    position: 32,
    title: '"Чигээрээ явна" уулзварын өмнө',
    task: 'Уулзварын өмнө "Чигээрээ явна" тэмдэг байна: тэр уулзварт зөвхөн чигээрээ. Уулзварыг нэвтэрсний дараа шатахуун станц руу зүүн дохио (Q) асааж эргэж болно.',
    law: { clause: null, text: SCOPE_LAW },
    tiles: signAt(
      signAt(junctionThenDriveway('left'), [0, 1], [{ type: 'aheadOnly', dir: 'n' }]),
      [0, 3],
      [FUEL],
    ),
    player: { at: [0, 0], dir: 'n', turns: ['straight', 'left'] },
    rules: [],
    flaw: 'wrongTurn',
    flawReason: REASON.wrongTurn,
    questions: ['5.53'],
  },
  {
    ...BASE,
    id: '5.33',
    position: 33,
    title: '"Чигээрээ явна" замын хэсгийн эхэнд',
    task: 'Уулзварын цаана, замын хэсгийн эхэнд "Чигээрээ явна" тэмдэг байна: дараагийн уулзвар хүртэл зүүн тийш эргэж болохгүй. Шатахуун станц руу бүү эргэ, чигээрээ яв.',
    law: { clause: null, text: SCOPE_LAW },
    tiles: signAt(junctionThenDriveway('left'), [0, 3], [{ type: 'aheadOnly', dir: 'n' }, FUEL]),
    player: { at: [0, 0], dir: 'n', turns: ['straight', 'straight'] },
    flawRoute: { turns: ['straight', 'left'] },
    rules: [],
    flaw: 'wrongTurn',
    flawReason: REASON.wrongTurn,
    questions: ['5.55'],
  },
  {
    ...BASE,
    id: '5.34',
    position: 34,
    title: '"Зүүн тийш явна" ба дэлгүүрийн гарц',
    task: 'Уулзварын цаана "Зүүн тийш явна" тэмдэг байна. Энэ тэмдэг хажуугийн дэлгүүрийн гарц руу баруун тийш эргэхийг хориглохгүй: баруун дохио (E) асааж дэлгүүр рүү эргэ.',
    law: { clause: null, text: SCOPE_LAW },
    tiles: signAt(junctionThenDriveway('right'), [0, 3], [{ type: 'leftOnly', dir: 'n' }]),
    player: { at: [0, 0], dir: 'n', turns: ['straight', 'right'] },
    rules: ['signal'],
    flaw: 'noSignal',
    flawReason: REASON.signal,
    questions: ['5.65'],
  },
];
