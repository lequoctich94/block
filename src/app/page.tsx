import { redirect } from 'next/navigation';
import { routing } from '@/i18n/routing';

// This page only renders when the `locale` is set to the root
export default function RootPage() {
  // Redirect to default locale
  redirect(`/${routing.defaultLocale}`);
}
