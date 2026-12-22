import Link from 'next/link';
import { PANEL, PANEL_HOVER } from '@/lib/ui';

type QuestionCardProps = {
  number: number;
  text: string;
  isScene: boolean;
  href: string;
  isSolved: boolean; // зөв хариулсан: ✓
};

// Асуултын карт: дугаар, асуултын текст, 3D зурагтай бол тэмдэг, зөв хариулсан бол ✓.
// Дарахад тест тэндээс эхэлнэ
export function QuestionCard({ number, text, isScene, href, isSolved }: QuestionCardProps) {
  return (
    <li>
      <Link
        href={href}
        prefetch={false}
        aria-label={isSolved ? `${number}. ${text} — зөв хариулсан` : undefined}
        className={`${PANEL} ${PANEL_HOVER} group flex h-full items-start gap-4 px-5 py-4`}
      >
        <span className="w-10 flex-none font-display text-2xl font-black text-brand tabular-nums">
          {number}
        </span>
        <span className="line-clamp-3 flex-1 leading-snug text-white/85 group-hover:text-white">
          {text}
        </span>
        {isScene && (
          <span className="flex-none rounded-full bg-brand/15 px-2.5 py-1 text-xs font-semibold text-brand">
            3D
          </span>
        )}
        {isSolved && (
          <span
            aria-hidden
            className="flex-none rounded-full bg-green-500/15 px-2.5 py-1 text-xs font-semibold text-green-400"
          >
            ✓
          </span>
        )}
      </Link>
    </li>
  );
}
