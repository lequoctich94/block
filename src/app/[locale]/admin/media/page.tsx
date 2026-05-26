import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth/session';
import { AdminMediaPage } from '@/components/admin/admin-media-page';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export default async function AdminMediaLibraryPage({ params }: PageProps) {
  const { locale } = await params;
  const session = await getAdminSession();
  if (!session) {
    redirect(`/${locale}/admin/login`);
  }

  return <AdminMediaPage />;
}
