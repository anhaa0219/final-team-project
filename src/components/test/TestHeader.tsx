type TestHeaderProps = {
  topic: string;
  number: number;
  total: number;
  secondsLeft: number;
};

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return `${String(minutes).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

// Тестийн толгой: сэдэв, асуултын дугаар ба үлдсэн хугацаа
export function TestHeader({ topic, number, total, secondsLeft }: TestHeaderProps) {
  const timerLook =
    secondsLeft < 60
      ? 'border-red-500/70 bg-red-500/15 text-red-400'
      : 'border-brand/60 bg-brand/10 text-brand';
  return (
    <header className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="text-xs uppercase tracking-[0.3em] text-brand">
          Асуулт {number} / {total}
        </p>
        <h1 className="truncate font-display text-2xl font-black sm:text-3xl">{topic}</h1>
      </div>
      <span
        className={`flex-none rounded-full border px-5 py-1.5 text-lg font-bold tabular-nums ${timerLook}`}
      >
        {formatTime(secondsLeft)}
      </span>
    </header>
  );
}
