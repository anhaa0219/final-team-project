import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoadingScreen } from '@/components/LoadingScreen';
import { PayFeature } from './_features/PayFeature';

export const metadata: Metadata = {
  title: 'Бүгдийг нээх',
  description: '800 тест болон симуляцийн бүх түвшин — сард 19 900₮.',
};

export default function PayPage({ searchParams }: PageProps<'/pay'>) {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <PayFeature searchParams={searchParams} />
    </Suspense>
  );
}
