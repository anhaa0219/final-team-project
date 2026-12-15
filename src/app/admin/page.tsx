import { AdminFeature } from './_features/AdminFeature';

export default function AdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <AdminFeature searchParams={searchParams} />;
}
