import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth/session';

interface AdminHomePageProps {
  params: Promise<{ locale: string }>;
}

const shortcuts = [
  {
    href: 'posts',
    titleKey: 'postsTitle' as const,
    summaryKey: 'postsSummary' as const,
  },
  {
    href: 'post-kinds',
    titleKey: 'kindsTitle' as const,
    summaryKey: 'kindsSummary' as const,
  },
  {
    href: 'content',
    titleKey: 'taxonomyTitle' as const,
    summaryKey: 'taxonomySummary' as const,
  },
  {
    href: 'media',
    titleKey: 'mediaTitle' as const,
    summaryKey: 'mediaSummary' as const,
  },
  {
    href: 'stats',
    titleKey: 'statsTitle' as const,
    summaryKey: 'statsSummary' as const,
  },
] as const;

export default async function AdminHomePage({ params }: AdminHomePageProps) {
  const { locale } = await params;
  const session = await getAdminSession();
  const td = await getTranslations('adminDashboard');

  if (!session) {
    redirect(`/${locale}/admin/login`);
  }

  const base = `/${locale}/admin`;

  return (
    <div className="space-y-12">
      <header className="border-b border-slate-200 pb-10">
        <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-slate-500">
          {td('eyebrow')}
        </p>
        <h1 className="mt-3 font-serif text-3xl font-medium tracking-tight text-slate-900 sm:text-4xl">
          {td('title')}
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-600">
          {td('intro', { username: session.username })}
        </p>
      </header>

      <section aria-labelledby="admin-shortcuts">
        <h2 id="admin-shortcuts" className="sr-only">
          {td('ariaShortcuts')}
        </h2>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shortcuts.map((item) => (
            <li key={item.href}>
              <Link
                href={`${base}/${item.href}`}
                className="group flex h-full flex-col rounded-lg border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors hover:border-slate-300 hover:bg-slate-50/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
              >
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                  {td('shortcutOpen')}
                </span>
                <span className="mt-3 font-serif text-xl font-medium text-slate-900">
                  {td(item.titleKey)}
                </span>
                <span className="mt-3 flex-grow text-sm leading-relaxed text-slate-600">
                  {td(item.summaryKey)}
                </span>
                <span className="mt-5 text-xs font-medium text-slate-500 transition-colors group-hover:text-slate-800">
                  {td('shortcutContinue')} →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
