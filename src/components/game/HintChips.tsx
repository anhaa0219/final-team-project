const HINTS = ['Хулгана — жолоо', 'Чирэх — камер', 'Гүйлгэх — хурд', 'Дарах — өнгө'];

/** Small outlined chips explaining how to play with the background scene. */
export function HintChips() {
  return (
    <ul className="flex flex-wrap gap-2">
      {HINTS.map((hint) => (
        <li
          key={hint}
          className="rounded-full border border-white/15 px-3 py-1 text-xs text-white/60"
        >
          {hint}
        </li>
      ))}
    </ul>
  );
}
