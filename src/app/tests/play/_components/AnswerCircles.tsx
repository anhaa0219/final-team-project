type AnswerCirclesProps = {
  count: number;
  picked: number | null;
  answer: number;
  onPick: (option: number) => void;
};

function circleStyle(option: number, picked: number | null, answer: number) {
  if (picked === null)
    return 'border-brand/70 bg-ink/80 hover:border-brand hover:bg-brand/15 hover:shadow-[0_0_22px_rgba(255,196,0,0.35)]';
  if (option === answer)
    return 'border-green-400 bg-green-500 shadow-[0_0_22px_rgba(34,197,94,0.5)]';
  if (option === picked) return 'border-red-400 bg-red-500';
  return 'border-white/15 bg-ink/80 opacity-50';
}

// Шалгалтынх шиг дугаартай дугуй товчнууд
export function AnswerCircles({ count, picked, answer, onPick }: AnswerCirclesProps) {
  const options = Array.from({ length: count }, (_, option) => option);
  return (
    <div className="flex justify-center gap-[clamp(8px,3.5vw,44px)] py-2">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => onPick(option)}
          disabled={picked !== null}
          aria-label={`${option + 1}-р хариулт`}
          className="flex flex-col items-center gap-3"
        >
          <span className="font-display text-2xl font-black text-white">{option + 1}</span>
          <span
            className={`size-11 rounded-full border-2 transition active:scale-95 sm:size-14 ${circleStyle(option, picked, answer)}`}
          />
        </button>
      ))}
    </div>
  );
}
