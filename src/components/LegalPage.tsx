import Link from 'next/link';
import type { ReactNode } from 'react';

type LegalPageProps = {
  title: string;
  updated: string;
  children: ReactNode;
};

/** Plain dark page for legal text (privacy policy, data deletion). Public, no login needed. */
export function LegalPage({ title, updated, children }: LegalPageProps) {
  return (
    <main className="min-h-dvh bg-[#050505] px-5 py-12 text-white/85">
      <article className="mx-auto flex max-w-2xl flex-col gap-5 text-[15px] leading-7 [&_a]:text-[#ffc400] [&_a]:underline [&_h2]:mt-4 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-white [&_ul]:list-disc [&_ul]:pl-6">
        <Link href="/" className="text-sm text-[#ffc400]">
          ← jolooch.pro
        </Link>
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-black text-white">
          {title}
        </h1>
        <p className="text-sm text-white/50">Шинэчилсэн: {updated}</p>
        {children}
      </article>
    </main>
  );
}
