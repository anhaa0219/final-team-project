import Link from 'next/link';
import {
  DIRECTION_QUESTIONS,
  DIRECTIONS_TITLE,
  DIRECTIONS_TOPIC,
} from '@/lib/questions/directions';
import { PANEL, PANEL_HOVER } from '@/lib/ui';

// «Хаашаа явах вэ?» хэсэг: тэмдэг, гэрэл, зохицуулагчийг хараад зөв чигээ сонгоно (төлбөртэй)
export function DirectionsCard({ isLocked }: { isLocked: boolean }) {
  return (
    <Link
      href={isLocked ? '/pay' : `/tests/play?topic=${DIRECTIONS_TOPIC}`}
      aria-label={isLocked ? `${DIRECTIONS_TITLE} — төлбөртэй` : undefined}
      className={`${PANEL} ${PANEL_HOVER} group flex items-center gap-5 px-5 py-5 sm:px-7`}
    >
      <svg
        viewBox="0 0 48 48"
        className="h-12 w-12 flex-none fill-none stroke-brand stroke-[3.5] [stroke-linecap:round] [stroke-linejoin:round]"
        aria-hidden
      >
        <path d="M24 44V6M18 12l6-6 6 6" />
        <path d="M24 34c0-9-5-12-17-12M12 17l-5 5 5 5" />
        <path d="M24 34c0-9 5-12 17-12M36 17l5 5-5 5" />
      </svg>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-xl font-black group-hover:text-white sm:text-2xl">
          {DIRECTIONS_TITLE}
        </span>
        <span className="mt-1 block text-sm text-white/65">
          Тэмдэг, гэрлэн дохио, зохицуулагчийг хараад зөв чигээ сонго. Хариулсны дараа машин зөв
          замаар явна.
        </span>
      </span>
      <span className="flex-none rounded-full bg-brand/15 px-2.5 py-1 text-xs font-semibold text-brand">
        {isLocked && '🔒 '}
        {DIRECTION_QUESTIONS.length} тест
      </span>
    </Link>
  );
}
