import Link from 'next/link';

type TestFooterProps = {
  backHref: string;
  backLabel: string;
  onClose: () => void;
};

// Доод мөр: асуултууд (эсвэл сэдвүүд) рүү буцах холбоос ба шалгалтыг дуусгах товч
export function TestFooter({ backHref, backLabel, onClose }: TestFooterProps) {
  return (
    <footer className="flex items-center justify-between border-t border-white/10 pt-4">
      <Link
        href={backHref}
        className="inline-flex min-h-11 items-center text-sm font-semibold text-white/70 transition hover:text-brand"
      >
        {backLabel}
      </Link>
      <button
        type="button"
        onClick={onClose}
        className="min-h-11 rounded-full border border-white/20 px-5 py-2 text-sm text-white/70 transition hover:border-red-400 hover:text-red-400"
      >
        Тестийг дуусгах ✕
      </button>
    </footer>
  );
}
