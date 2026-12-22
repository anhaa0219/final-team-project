import Link from 'next/link';
import { type PlacementGrade, PASS_SCORE, gradePlacement } from '@/lib/placementRules';
import { formatMnt, PRICE_MNT } from '@/lib/pricing';
import { PRIMARY_BUTTON } from '@/lib/ui';

type PlacementResultProps = { correct: number; total: number };

const LOOK: Record<PlacementGrade, { icon: string; title: string; box: string; score: string }> = {
  passed: {
    icon: '🏆',
    title: 'Маш сайн! Та тэнцлээ',
    box: 'border-green-400/60 shadow-[0_0_40px_rgba(34,197,94,0.25)]',
    score: 'text-green-400',
  },
  near: {
    icon: '🚗',
    title: 'Сайн байна, гэхдээ арай болоогүй',
    box: 'border-brand/60 shadow-[0_0_40px_rgba(255,196,0,0.25)]',
    score: 'text-brand',
  },
  low: {
    icon: '💪',
    title: 'Санаа зоволтгүй',
    box: 'border-red-400/60 shadow-[0_0_40px_rgba(239,68,68,0.25)]',
    score: 'text-red-400',
  },
};

function resultText(grade: PlacementGrade, correct: number, total: number) {
  const missed = total - correct;
  if (grade === 'passed') {
    return `Та ${total} асуултаас ${correct}-д нь зөв хариуллаа. Мэдлэгээ мартахгүй байлгахын тулд Premium багцаар давтаж, жинхэнэ шалгалтандаа амжилттай тэнцээрэй.`;
  }
  const scoreLine = `Та ${total} асуултаас ${correct}-д нь зөв хариулж, ${missed}-д нь алдлаа.`;
  if (grade === 'near') {
    return `${scoreLine} Тэнцэхэд ${PASS_SCORE} зөв хариулт хэрэгтэй. Premium багцаар бэлдээд шалгалтандаа тэнцээрэй.`;
  }
  return `${scoreLine} Шалгалт хүртэл тогтмол давтвал заавал тэнцэнэ. Premium багцаар өдөр бүр давтаарай.`;
}

/** The one-time result: the score, a line for its level, and always the Premium offer first. */
export function PlacementResult({ correct, total }: PlacementResultProps) {
  const grade = gradePlacement(correct);
  const look = LOOK[grade];
  return (
    <div className={`w-full max-w-md rounded-3xl border bg-ink p-6 text-center sm:p-7 ${look.box}`}>
      <div className="mb-1 text-5xl">{look.icon}</div>
      <h1 className="font-display text-2xl font-black sm:text-3xl">{look.title}</h1>
      <p className={`my-3 font-display text-5xl font-black ${look.score}`}>
        {correct}/{total}
      </p>
      <p className="text-sm text-white/80">{resultText(grade, correct, total)}</p>
      <div className="mt-5 rounded-2xl border border-brand/50 bg-brand/10 p-4 text-left">
        <p className="font-display text-xl font-black text-brand">
          ☕ Кофе авах мөнгөөр бүх хичээлээ нээ
        </p>
        <p className="mt-1 text-sm text-white/70">
          Сард ердөө {formatMnt(PRICE_MNT)}-өөр Premium багц авч, бүх хичээл, 800 тест, 3D
          симуляцийг нээгээрэй. Автоматаар сунгагдахгүй.
        </p>
        <Link href="/pay" className={`${PRIMARY_BUTTON} mt-4 block text-center`}>
          Бүх хичээлээ нээх →
        </Link>
      </div>
      <Link
        href="/menu"
        className="mt-4 inline-flex min-h-11 items-center text-sm text-white/55 hover:text-white"
      >
        Үнэгүйгээр үргэлжлүүлэх
      </Link>
    </div>
  );
}
