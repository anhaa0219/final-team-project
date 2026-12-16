import { SignPicture } from '@/app/tests/play/_components/SignPicture';
import type { SignBoard } from '@/lib/questions/types';

// 3D зургийн буланд тэмдгийг нь томоор давтана: гудамжинд хол, жижиг харагддаг
export function SignInset({ boards }: { boards: SignBoard[] }) {
  if (boards.length === 0) return null;
  return (
    <div className="pointer-events-none absolute top-2 right-2 flex items-start gap-2 rounded-xl bg-slate-100/95 p-2 shadow-lg">
      {boards.map((board) => (
        <SignPicture
          key={`${board.type}-${board.below}`}
          board={board}
          alt="Зурган дээрх тэмдэг"
          size="small"
        />
      ))}
    </div>
  );
}
