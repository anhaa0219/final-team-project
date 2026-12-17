import type { Metadata } from 'next';
import { DataDeletion } from './_components/DataDeletion';

export const metadata: Metadata = { title: 'Өгөгдөл устгах — Жолооч' };

export default function DataDeletionPage() {
  return <DataDeletion />;
}
