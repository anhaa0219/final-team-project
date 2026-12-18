import type { Ref } from 'react';
import { SignGallery } from '@/app/tests/play/_components/SignGallery';
import { SignInset } from '@/app/tests/play/_components/SignInset';
import { insetBoards } from '@/app/tests/play/_lib/insetBoards';
import type { Question } from '@/lib/questions/types';
import { PANEL } from '@/lib/ui';

type QuestionPanelProps = {
  question: Question;
  canvasRef: Ref<HTMLCanvasElement>;
  phaseText: string;
  hasScene: boolean;
  showHint: boolean;
};

// Асуулт, тэмдгийн зураг эсвэл 3D үзэгдэл, хариултын жагсаалт
export function QuestionPanel(props: QuestionPanelProps) {
  const { question, canvasRef, phaseText, hasScene, showHint } = props;
  // 3D хөдөлгүүр нэг л canvas ашигладаг тул текст асуултад нуух боловч DOM-д үлдээнэ.
  // Намхан дэлгэцэд (утас хэвтээ) зураг өндрийн 55%-иас хэтрэхгүй: хажуугаар нь гүйлгэж болно
  return (
    <section className={`${PANEL} space-y-4 p-4 sm:p-5`}>
      <p className="text-lg leading-snug font-semibold sm:text-xl">{question.question}</p>
      {question.gallery && <SignGallery boards={question.gallery} />}
      <div
        className={`relative mx-auto aspect-[16/10] w-full short:max-w-[88dvh] ${hasScene ? '' : 'hidden'} overflow-hidden rounded-2xl border border-white/10 bg-sky-200`}
      >
        <canvas
          ref={canvasRef}
          className="absolute inset-0 block h-full w-full touch-none"
          aria-label="Асуултын 3D зураг"
        />
        <span className="pointer-events-none absolute top-2 left-2 rounded-full bg-ink/85 px-3 py-1 text-xs font-semibold text-brand">
          {phaseText}
        </span>
        <SignInset boards={insetBoards(question)} />
        {showHint && (
          <span className="pointer-events-none absolute right-2 bottom-1.5 text-[11px] font-bold text-white [text-shadow:0_1px_3px_rgba(0,0,0,.8)]">
            👆 Чирж эргүүлнэ, чимхэж томруулна
          </span>
        )}
      </div>
      <ol className="space-y-2">
        {question.options.map((text, option) => (
          <li key={text} className="flex gap-3 text-white/85">
            <span className="font-display font-black text-brand">{option + 1}.</span>
            <span>{text}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
