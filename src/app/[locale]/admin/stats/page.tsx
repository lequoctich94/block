import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth/session';
import { listPostViewStats } from '@/lib/posts/post-views';

type Locale = 'vi' | 'en';

const statusStyles: Record<string, string> = {
  draft: 'border-slate-200 bg-slate-100 text-slate-700',
  published: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  archived: 'border-amber-200 bg-amber-50 text-amber-800',
};

export default async function AdminStatsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const language = locale as Locale;
  const session = await getAdminSession();
  const t = await getTranslations('admin.stats');

  if (!session) {
    redirect(`/${locale}/admin/login`);
  }

  const rows = await listPostViewStats(language);
  const totalViews = rows.reduce((sum, row) => sum + row.viewCount, 0);
  const publishedCount = rows.filter((row) => row.status === 'published').length;

  const statusLabel = (status: string) => {
    if (status === 'draft') return t('statusDraft');
    if (status === 'published') return t('statusPublished');
    return t('statusArchived');
  };

  const formatDate = (date: Date | null) => {
    if (!date) return '—';
    return new Intl.DateTimeFormat(language === 'vi' ? 'vi-VN' : 'en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">
          {t('eyebrow')}
        </p>
        <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight text-slate-900">
          {t('title')}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">{t('lead')}</p>

        <dl className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
              {t('totalViews')}
            </dt>
            <dd className="mt-1 font-serif text-2xl font-medium text-slate-900">
              {totalViews.toLocaleString(language === 'vi' ? 'vi-VN' : 'en-US')}
            </dd>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
              {t('publishedPosts')}
            </dt>
            <dd className="mt-1 font-serif text-2xl font-medium text-slate-900">
              {publishedCount.toLocaleString(language === 'vi' ? 'vi-VN' : 'en-US')}
            </dd>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
              {t('allPosts')}
            </dt>
            <dd className="mt-1 font-serif text-2xl font-medium text-slate-900">
              {rows.length.toLocaleString(language === 'vi' ? 'vi-VN' : 'en-US')}
            </dd>
          </div>
        </dl>
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-3">{t('columnTitle')}</th>
                <th className="px-4 py-3">{t('columnType')}</th>
                <th className="px-4 py-3">{t('columnStatus')}</th>
                <th className="px-4 py-3 text-right">{t('columnViews')}</th>
                <th className="px-4 py-3">{t('columnPublished')}</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-600">
                    {t('empty')}
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <span className="font-medium text-slate-900">{row.title}</span>
                        <span className="font-mono text-xs text-slate-500">{row.slug}</span>
                        {row.isSpotlight ? (
                          <span className="w-fit rounded-full bg-slate-900 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                            {t('spotlight')}
                          </span>
                        ) : null}
                        {row.isHomeFeatured ? (
                          <span className="w-fit rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                            {t('homeFeatured')}
                            {row.homeFeaturedOrder != null ? ` #${row.homeFeaturedOrder}` : ''}
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{row.type}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded border px-2 py-0.5 text-[11px] font-medium ${statusStyles[row.status] ?? statusStyles.draft}`}
                      >
                        {statusLabel(row.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-slate-900">
                      {row.viewCount.toLocaleString(language === 'vi' ? 'vi-VN' : 'en-US')}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(row.publishedAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/${locale}/admin/posts/${row.id}/edit`}
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50"
                      >
                        {t('edit')}
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
