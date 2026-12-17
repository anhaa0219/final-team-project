import type { Metadata } from 'next';
import { PrivacyPolicy } from './_components/PrivacyPolicy';

export const metadata: Metadata = { title: 'Нууцлалын бодлого — Жолооч' };

export default function PrivacyPage() {
  return <PrivacyPolicy />;
}
