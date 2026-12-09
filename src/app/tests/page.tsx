import type { Metadata } from 'next';
import { TopicList } from '@/app/tests/_features/TopicList';

export const metadata: Metadata = {
  title: '800 тест',
  description: 'Замын хөдөлгөөний дүрмийн цахим тестийн сэдвүүд.',
};

export default function TestsPage() {
  return <TopicList />;
}
