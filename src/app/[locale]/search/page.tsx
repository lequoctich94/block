import type { ComponentProps } from 'react';
import { getTranslations } from 'next-intl/server';
import { asc, eq } from 'drizzle-orm';
import { Header } from '@/components/layout/header';
import { PostCard } from '@/components/posts/post-card';
import { SearchForm } from '@/components/search/search-form';
import { SearchFilters } from '@/components/search/search-filters';
import { db } from '@/lib/db/client';
import { postKinds } from '@/lib/db/schema';

type SearchPostCard = ComponentProps<typeof PostCard>['post'];

async function listKindFilterOptions(language: string) {
  const rows = await db
    .select({
      slug: postKinds.slug,
      labelVi: postKinds.labelVi,
      labelEn: postKinds.labelEn,
    })
    .from(postKinds)
    .where(eq(postKinds.isActive, true))
    .orderBy(asc(postKinds.sortOrder), asc(postKinds.slug));

  return rows.map((r) => ({
    slug: r.slug,
    label: language === 'vi' ? r.labelVi : r.labelEn,
  }));
}

async function getSearchResults(
  q: string,
  type: string | null,
  category: string | null,
  tag: string | null,
  language: string,
  page: number = 1,
) {
  const baseUrl = process.env.APP_URL || 'http://localhost:3000';
  const params = new URLSearchParams({
    q: q || '',
    language,
    page: page.toString(),
    limit: '12',
  });

  if (type) params.append('type', type);
  if (category) params.append('category', category);
  if (tag) params.append('tag', tag);

  const res = await fetch(`${baseUrl}/api/search?${params.toString()}`, {
    cache: 'no-store',
  });
  if (!res.ok) return { data: [], pagination: null, query: {} };
  return res.json();
}

async function getCategories(language: string) {
  const baseUrl = process.env.APP_URL || 'http://localhost:3000';
  const res = await fetch(`${baseUrl}/api/categories?language=${language}`, {
    cache: 'no-store',
  });
  if (!res.ok) return { data: [] };
  return res.json();
}

async function getTags(language: string) {
  const baseUrl = process.env.APP_URL || 'http://localhost:3000';
  const res = await fetch(`${baseUrl}/api/tags?language=${language}`, {
    cache: 'no-store',
  });
  if (!res.ok) return { data: [] };
  return res.json();
}

export default async function SearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    q?: string;
    type?: string;
    category?: string;
    tag?: string;
    page?: string;
  }>;
}) {
  const { locale } = await params;
  const {
    q = '',
    type,
    category,
    tag,
    page = '1',
  } = await searchParams;

  const t = await getTranslations('search');

  const { data: results, pagination, query: searchQuery } = await getSearchResults(
    q,
    type || null,
    category || null,
    tag || null,
    locale,
    parseInt(page, 10),
  );
  const { data: categories } = await getCategories(locale);
  const { data: tags } = await getTags(locale);
  const kindOptions = await listKindFilterOptions(locale);

  const paginationLinkClass =
    'rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-800 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors hover:border-slate-300 hover:bg-slate-50';

  return (
    <div className="min-h-screen bg-[#fafaf9] text-slate-900">
      <Header />
      <main className="container mx-auto max-w-6xl px-4 py-14">
        <header className="border-b border-slate-200 pb-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">
            {t('heroEyebrow')}
          </p>
          <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight text-slate-950">
            {t('title')}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">{t('subtitle')}</p>
        </header>

        <div className="mt-8">
          <SearchForm
            initialQuery={q}
            initialType={type}
            initialCategory={category}
            initialTag={tag}
            locale={locale}
            kindOptions={kindOptions}
            placeholder={t('placeholder')}
            submitLabel={t('submit')}
            allTypesLabel={t('allTypes')}
          />
        </div>

        {(q || type || category || tag) && (
          <div className="mt-6">
            <SearchFilters
              kindOptions={kindOptions}
              categories={categories}
              tags={tags}
              currentType={type}
              currentCategory={category}
              currentTag={tag}
              locale={locale}
              currentQuery={q}
            />
          </div>
        )}

        {q || type || category || tag ? (
          <>
            <div className="mt-8">
              <p className="text-sm text-slate-600">
                {t('resultCount', { count: pagination?.total ?? 0 })}
                {q ? t('foundQuery', { q }) : null}
              </p>
            </div>

            {results.length > 0 ? (
              <>
                <div className="mt-6 mb-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {(results as SearchPostCard[]).map((post) => (
                    <PostCard key={post.id} post={post} />
                  ))}
                </div>

                {pagination && pagination.totalPages > 1 && (
                  <div className="flex flex-wrap items-center justify-center gap-4">
                    {pagination.page > 1 && (
                      <a
                        href={`/${locale}/search?${new URLSearchParams({
                          ...searchQuery,
                          page: (pagination.page - 1).toString(),
                        }).toString()}`}
                        className={paginationLinkClass}
                      >
                        {t('prev')}
                      </a>
                    )}
                    <span className="text-sm text-slate-600">
                      {t('pageOf', {
                        page: pagination.page,
                        total: pagination.totalPages,
                      })}
                    </span>
                    {pagination.page < pagination.totalPages && (
                      <a
                        href={`/${locale}/search?${new URLSearchParams({
                          ...searchQuery,
                          page: (pagination.page + 1).toString(),
                        }).toString()}`}
                        className={paginationLinkClass}
                      >
                        {t('next')}
                      </a>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="mt-8 rounded-lg border border-dashed border-slate-300 bg-white px-8 py-14 text-center">
                <p className="text-sm font-medium text-slate-800">{t('noResults')}</p>
                <p className="mt-2 text-sm text-slate-600">{t('tryDifferent')}</p>
              </div>
            )}
          </>
        ) : (
          <div className="mt-10 rounded-lg border border-dashed border-slate-300 bg-white px-8 py-14 text-center">
            <p className="text-sm font-medium text-slate-800">{t('enterQuery')}</p>
            <p className="mt-2 text-sm text-slate-600">{t('enterHint')}</p>
          </div>
        )}
      </main>
    </div>
  );
}
