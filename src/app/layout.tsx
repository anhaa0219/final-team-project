import { ClerkProvider } from '@clerk/nextjs';
import type { Metadata } from 'next';
import { Geist, Nunito } from 'next/font/google';
import './globals.css';

const nunito = Nunito({
  variable: '--font-nunito',
  weight: ['800', '900'],
  subsets: ['latin', 'cyrillic', 'cyrillic-ext'],
});
const geist = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin', 'cyrillic', 'cyrillic-ext'],
});

export const metadata: Metadata = {
  title: '800 тест · Жолоочийн симулятор',
  description: 'Замын хөдөлгөөний дүрмийн 800 тест ба 3D жолоодлогын дадлага',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <ClerkProvider signInUrl="/" signInFallbackRedirectUrl="/menu">
      <html
        lang="mn"
        className={`${geist.variable} ${nunito.variable} h-full bg-neutral-950 antialiased`}
      >
        <body className="min-h-full font-sans text-white">{children}</body>
      </html>
    </ClerkProvider>
  );
}
