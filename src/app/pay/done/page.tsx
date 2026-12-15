import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoadingScreen } from '@/components/LoadingScreen';
import { PayDoneFeature } from './_features/PayDoneFeature';

export const metadata: Metadata = { title: 'Төлбөр' };

export default function PayDonePage({ searchParams }: PageProps<'/pay/done'>) {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <PayDoneFeature searchParams={searchParams} />
    </Suspense>
  );
}
