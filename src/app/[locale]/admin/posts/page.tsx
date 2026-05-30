import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { and, asc, desc, eq } from 'drizzle-orm';
import { db } from '@/lib/db/client';
import { getAdminSession } from '@/lib/auth/session';
import { posts, postTranslations, postKinds, users } from '@/lib/db/schema';
import { AdminPostsLibrary } from '@/components/admin/admin-posts-library';

type Locale = 'vi' | 'en';

function difficultyKey(
  level: string,
): 'difficultyBeginner' | 'difficultyIntermediate' | 'difficultyAdvanced' | null {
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
      featuredImageUrl: posts.featuredImageUrl,
      isSpotlight: posts.isSpotlight,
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

  const difficultyLabels: Record<string, string> = {
    beginner: tCard('difficultyBeginner'),
    intermediate: tCard('difficultyIntermediate'),
    advanced: tCard('difficultyAdvanced'),
  };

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
          {t('posts.libraryLead')}{' '}
          <Link
            href={`/${locale}/admin/media`}
            className="font-medium text-slate-900 underline decoration-slate-300 underline-offset-2 hover:decoration-slate-500"
          >
            {t('posts.mediaLibraryLink')}
          </Link>
          . {t('posts.subtitle')}{' '}
          <Link
            href={`/${locale}/admin/post-kinds`}
            className="font-medium text-slate-900 underline decoration-slate-300 underline-offset-2 hover:decoration-slate-500"
          >
            {t('posts.publicationKindsLink')}
          </Link>
          .
        </p>

        <div className="mt-5">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
            {t('posts.createNew')}
          </p>
          <div className="flex flex-wrap gap-2">
            {kinds.map((k) => {
              const label = language === 'vi' ? k.labelVi : k.labelEn;
              return (
                <Link
                  key={k.slug}
                  href={`/${locale}/admin/posts/new?type=${encodeURIComponent(k.slug)}`}
                  className={
                    k.supportsChapters
                      ? 'rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm transition-colors hover:border-slate-400 hover:bg-slate-50'
                      : 'rounded-lg border border-slate-800 bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800'
                  }
                >
                  + {t('posts.newLabel')} · {label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      <AdminPostsLibrary
        locale={locale}
        posts={rows.map((row) => ({
          ...row,
          status: row.status as 'draft' | 'published' | 'archived',
          publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
          difficultyLevel: row.difficultyLevel
            ? difficultyKey(row.difficultyLevel as string)
              ? (row.difficultyLevel as string)
              : null
            : null,
        }))}
        kinds={kinds.map((k) => ({
          slug: k.slug,
          label: language === 'vi' ? k.labelVi : k.labelEn,
          supportsChapters: k.supportsChapters,
        }))}
        labels={{
          searchPlaceholder: t('posts.searchPlaceholder'),
          allTypes: t('posts.allTypes'),
          allStatuses: t('posts.allStatuses'),
          statusDraft: t('posts.statusDraft'),
          statusPublished: t('posts.statusPublished'),
          statusArchived: t('posts.statusArchived'),
          empty: t('posts.empty'),
          emptyFiltered: t('posts.emptyFiltered'),
          edit: t('posts.edit'),
          spotlight: t('posts.spotlight'),
          noImage: t('posts.noImage'),
          readingMinutes: t('posts.readingMinutes'),
          mediaLibrary: t('posts.mediaLibrary'),
          count: t('posts.count'),
        }}
        difficultyLabels={difficultyLabels}
      />
    </div>
  );
}
