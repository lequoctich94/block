import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth/session';
import { AdminPostKindsPage } from '@/components/admin/admin-post-kinds-page';

export default async function AdminPostKindsRoutePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const session = await getAdminSession();

  if (!session) {
    redirect(`/${locale}/admin/login`);
  }

  return <AdminPostKindsPage locale={locale} />;
}
