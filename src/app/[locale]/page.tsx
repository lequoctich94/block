import type { ComponentProps } from 'react';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { asc, eq } from 'drizzle-orm';
import { Header } from '@/components/layout/header';
import { PostCard } from '@/components/posts/post-card';
import { db } from '@/lib/db/client';
import { postKinds } from '@/lib/db/schema';

type PostCardPost = ComponentProps<typeof PostCard>['post'];

async function getLatestPosts(
  language: string,
): Promise<{ data: PostCardPost[] }> {
  const baseUrl = process.env.APP_URL || 'http://localhost:3000';
  const res = await fetch(`${baseUrl}/api/posts?language=${language}&limit=6`, {
    cache: 'no-store',
  });
  if (!res.ok) return { data: [] };
  return (await res.json()) as { data: PostCardPost[] };
}

async function listActiveKinds() {
  return db
    .select({
      slug: postKinds.slug,
      labelVi: postKinds.labelVi,
      labelEn: postKinds.labelEn,
      supportsChapters: postKinds.supportsChapters,
    })
    .from(postKinds)
    .where(eq(postKinds.isActive, true))
    .orderBy(asc(postKinds.sortOrder), asc(postKinds.slug));
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const t = await getTranslations('home');
  const { locale } = await params;
  const { data: posts } = await getLatestPosts(locale);
  const kinds = await listActiveKinds();
  const isVi = locale === 'vi';

  return (
    <div className="min-h-screen bg-[#fafaf9] text-slate-900">
      <Header />
      <main className="container mx-auto max-w-6xl px-4 py-14 sm:py-16">
        <header className="border-b border-slate-200 pb-14">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-500">
            {t('eyebrow')}
          </p>
          <h1 className="mt-4 font-serif text-4xl font-medium tracking-tight text-slate-950 sm:text-5xl">
            {t('title')}
          </h1>
          <p className="mt-2 text-sm font-medium text-slate-700">{t('subtitle')}</p>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-600">
            {t('description')}
          </p>
        </header>

        <section aria-labelledby="home-latest" className="mt-14">
          <h2 id="home-latest" className="font-serif text-2xl font-medium tracking-tight text-slate-900">
            {t('latestHeading')}
          </h2>
          {posts.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-lg border border-dashed border-slate-300 bg-white px-8 py-14 text-center">
              <p className="text-sm leading-relaxed text-slate-600">{t('noPosts')}</p>
              <p className="mt-3 font-mono text-xs text-slate-500">{t('noPostsHint')}</p>
            </div>
          )}
        </section>

        <section aria-labelledby="home-sections" className="mt-16 border-t border-slate-200 pt-14">
          <h2 id="home-sections" className="font-serif text-2xl font-medium tracking-tight text-slate-900">
            {t('sectionsHeading')}
          </h2>
          <p className="mt-2 max-w-xl text-sm text-slate-600">{t('sectionsLead')}</p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {kinds.map((k) => {
              const label = isVi ? k.labelVi : k.labelEn;
              return (
                <li key={k.slug}>
                  <Link
                    href={`/${locale}/${k.slug}`}
                    className="group flex flex-col rounded-lg border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors hover:border-slate-300 hover:bg-slate-50/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
                  >
                    <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                      {k.slug}
                    </span>
                    <span className="mt-2 font-serif text-xl font-medium text-slate-900">{label}</span>
                    {k.supportsChapters ? (
                      <span className="mt-3 text-xs text-slate-500">{t('sectionChapters')}</span>
                    ) : (
                      <span className="mt-3 text-xs text-slate-500">{t('sectionReading')}</span>
                    )}
                    <span className="mt-4 text-xs font-medium text-slate-500 transition-colors group-hover:text-slate-800">
                      {t('sectionCta')} →
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </main>
    </div>
  );
}
