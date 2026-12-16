import { SignPicture } from '@/app/tests/play/_components/SignPicture';
import type { SignBoard } from '@/lib/questions/types';

const LETTERS = ['А', 'Б', 'В', 'Г', 'Д'];

// «Аль тэмдэг…» асуулт: тэмдгүүдийг зэрэгцүүлж, хоёроос олон бол А, Б, В гэж нэрлэнэ
export function SignGallery({ boards }: { boards: SignBoard[] }) {
  const isLettered = boards.length > 1;
  return (
    <ul className="flex items-start justify-evenly gap-4 rounded-2xl border border-white/10 bg-slate-100 px-4 py-6">
      {boards.map((board, index) => (
        <li key={LETTERS[index]} className="flex min-w-0 flex-col items-center gap-3">
          {isLettered && (
            <span className="rounded-full bg-ink px-3 py-0.5 font-display text-lg font-black text-brand">
              {LETTERS[index]}
            </span>
          )}
          <SignPicture
            board={board}
            alt={isLettered ? `${LETTERS[index]} тэмдэг` : 'Асуултын тэмдэг'}
            size="large"
          />
        </li>
      ))}
    </ul>
  );
}
