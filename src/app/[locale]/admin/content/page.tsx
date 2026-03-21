import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth/session';
import { AdminContentPage } from '@/components/admin/admin-content-page';

export default async function AdminContentRoutePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const session = await getAdminSession();

  if (!session) {
    redirect(`/${locale}/admin/login`);
  }

  return <AdminContentPage locale={locale} />;
}
