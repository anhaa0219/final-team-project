import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoadingScreen } from '@/components/LoadingScreen';
import { formatMnt, PRICE_MNT } from '@/lib/pricing';
import { PayFeature } from './_features/PayFeature';

export const metadata: Metadata = {
  title: 'Бүгдийг нээх',
  description: `800 тест болон симуляцийн бүх түвшин — сард ${formatMnt(PRICE_MNT)}.`,
};

export default function PayPage({ searchParams }: PageProps<'/pay'>) {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <PayFeature searchParams={searchParams} />
    </Suspense>
  );
}
