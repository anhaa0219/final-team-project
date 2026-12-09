import Link from 'next/link';

type TestFooterProps = {
  onClose: () => void;
};

// Доод мөр: сэдвүүд рүү буцах холбоос ба шалгалтыг дуусгах товч
export function TestFooter({ onClose }: TestFooterProps) {
  return (
    <footer className="flex items-center justify-between border-t border-white/10 pt-4">
      <Link
        href="/tests"
        className="text-sm font-semibold text-white/70 transition hover:text-brand"
      >
        ← Сэдвүүд
      </Link>
      <button
        type="button"
        onClick={onClose}
        className="rounded-full border border-white/20 px-5 py-2 text-sm text-white/70 transition hover:border-red-400 hover:text-red-400"
      >
        Тестийг дуусгах ✕
      </button>
    </footer>
  );
}
