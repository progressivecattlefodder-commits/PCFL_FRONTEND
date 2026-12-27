import { redirect } from 'next/navigation';

export default async function LegacyEmployeesPage({
  searchParams,
}: {
  searchParams: Promise<{ new?: string }>;
}) {
  const params = await searchParams;
  redirect(params.new === '1' ? '/admin/users?new=1' : '/admin/users');
}
