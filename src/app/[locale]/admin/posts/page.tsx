import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { and, asc, desc, eq } from 'drizzle-orm';
import { db } from '@/lib/db/client';
import { getAdminSession } from '@/lib/auth/session';
import { posts, postTranslations, postKinds, users } from '@/lib/db/schema';
import { AdminPostDeleteButton } from '@/components/admin/admin-post-delete-button';

type Locale = 'vi' | 'en';

function difficultyKey(level: string): 'difficultyBeginner' | 'difficultyIntermediate' | 'difficultyAdvanced' | null {
  if (level === 'beginner' || level === 'intermediate' || level === 'advanced') {
    return `difficulty${level.charAt(0).toUpperCase()}${level.slice(1)}` as
      | 'difficultyBeginner'
      | 'difficultyIntermediate'
      | 'difficultyAdvanced';
  }
  return null;
}

export default async function AdminPostsListPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const language = locale as Locale;
  const session = await getAdminSession();
  const t = await getTranslations('admin');
  const tCard = await getTranslations('postCard');

  if (!session) {
    redirect(`/${locale}/admin/login`);
  }

  const kinds = await db
    .select({
      slug: postKinds.slug,
      labelVi: postKinds.labelVi,
      labelEn: postKinds.labelEn,
      supportsChapters: postKinds.supportsChapters,
    })
    .from(postKinds)
    .where(eq(postKinds.isActive, true))
    .orderBy(asc(postKinds.sortOrder), asc(postKinds.slug));

  const rows = await db
    .select({
      id: posts.id,
      slug: posts.slug,
      type: posts.type,
      status: posts.status,
      publishedAt: posts.publishedAt,
      title: postTranslations.title,
      excerpt: postTranslations.excerpt,
      readingTime: postTranslations.readingTime,
      difficultyLevel: postTranslations.difficultyLevel,
      authorUsername: users.username,
    })
    .from(posts)
    .innerJoin(
      postTranslations,
      and(eq(posts.id, postTranslations.postId), eq(postTranslations.language, language)),
    )
    .innerJoin(users, eq(posts.authorId, users.id))
    .orderBy(desc(posts.createdAt))
    .limit(200);

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">
          {t('common.administration')}
        </p>
        <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight text-slate-900">
          {t('posts.title')}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">
          {t('posts.subtitle')}{' '}
          <Link
            href={`/${locale}/admin/post-kinds`}
            className="font-medium text-slate-900 underline decoration-slate-300 underline-offset-2 hover:decoration-slate-500"
          >
            {t('posts.publicationKindsLink')}
          </Link>
          .
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          {kinds.map((k) => {
            const label = language === 'vi' ? k.labelVi : k.labelEn;
            const cls = k.supportsChapters
              ? 'rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm hover:border-slate-400 hover:bg-slate-50'
              : 'rounded-lg border border-slate-800 bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800';
            return (
              <a
                key={k.slug}
                href={`/${locale}/admin/posts/new?type=${encodeURIComponent(k.slug)}`}
                className={cls}
              >
                + {t('posts.newLabel')} · {label}
              </a>
            );
          })}
        </div>
      </div>

      <div className="space-y-4">
        {rows.length === 0 ? (
          <div className="text-sm text-slate-600">{t('posts.empty')}</div>
        ) : (
          rows.map((row) => {
            const diffKey =
              row.difficultyLevel &&
              difficultyKey(row.difficultyLevel as string);

            return (
              <div
                key={row.id}
                className="rounded-lg border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-700">
                        {row.type}
                      </span>
                      <span className="text-xs text-slate-600">
                        {t('posts.status')}: {row.status}
                      </span>
                      {diffKey ? (
                        <span className="rounded border border-slate-200 px-2 py-0.5 text-xs text-slate-700">
                          {tCard(diffKey)}
                        </span>
                      ) : null}
                    </div>
                    <div className="mb-1 text-lg font-semibold text-slate-900">{row.title}</div>
                    {row.excerpt && (
                      <div className="mb-3 line-clamp-2 text-sm text-slate-600">{row.excerpt}</div>
                    )}
                    <div className="text-xs text-slate-500">
                      {t('posts.metaLine', {
                        slug: row.slug,
                        authorLabel: t('posts.author'),
                        author: row.authorUsername,
                      })}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <a
                      href={`/${locale}/admin/posts/${row.id}/edit`}
                      className="rounded-lg border border-slate-200 bg-[#fafaf9] px-3 py-2 text-sm text-slate-800 transition-colors hover:border-slate-300"
                    >
                      {t('posts.edit')}
                    </a>
                    <AdminPostDeleteButton
                      locale={language}
                      postId={row.id}
                      postSlug={row.slug}
                      postType={row.type}
                    />
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
