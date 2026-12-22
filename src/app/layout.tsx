import { ClerkProvider } from '@clerk/nextjs';
import type { Metadata, Viewport } from 'next';
import { Geist, Nunito } from 'next/font/google';
import { Suspense } from 'react';
import { ActivityPing } from '@/components/activity/ActivityPing';
import { AutoFullscreen } from '@/components/AutoFullscreen';
import { FeedbackButton } from '@/components/feedback/FeedbackButton';
import { UpdateWatcher } from '@/components/update/UpdateWatcher';
import './globals.css';

const nunito = Nunito({
  variable: '--font-nunito',
  weight: ['800', '900'],
  style: ['normal', 'italic'],
  subsets: ['latin', 'cyrillic', 'cyrillic-ext'],
});
const geist = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin', 'cyrillic', 'cyrillic-ext'],
});

export const metadata: Metadata = {
  title: { default: 'Жолооч', template: '%s · Жолооч' },
  description: 'Замын хөдөлгөөний дүрэм, жолооны онолын интерактив сургалтын платформ',
  applicationName: 'Жолооч',
};

export const viewport: Viewport = { themeColor: '#1e1f23', viewportFit: 'cover' };

// No page needs more than a few seconds; if one ever hangs, stop it after 30 s instead of 300 s.
export const maxDuration = 30;

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <ClerkProvider
      signInUrl="/"
      signInFallbackRedirectUrl="/menu"
      localization={{
        signIn: {
          start: {
            title: 'Жолоочид нэвтрэх',
            titleCombined: 'Жолоочид нэвтрэх',
            subtitle: 'Сургалтаа үргэлжлүүлэхийн тулд нэвтэрнэ үү',
            subtitleCombined: 'Сургалтаа үргэлжлүүлэхийн тулд нэвтэрнэ үү',
          },
        },
      }}
    >
      <html
        lang="mn"
        className={`${geist.variable} ${nunito.variable} h-full bg-[#0b0b0d] antialiased`}
      >
        <body className="min-h-full font-sans text-white">
          {children}
          <Suspense fallback={null}>
            <FeedbackButton />
            <UpdateWatcher />
            <ActivityPing />
          </Suspense>
          <AutoFullscreen />
        </body>
      </html>
    </ClerkProvider>
  );
}
