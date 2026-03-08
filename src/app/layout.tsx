import { routing } from '@/i18n/routing';

// This page only renders when the `locale` is set to the root
// Since we're using the `[locale]` route structure, this file
// should rarely be hit
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
