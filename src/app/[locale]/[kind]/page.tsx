import type { ComponentProps } from 'react';
import { getTranslations } from 'next-intl/server';
import { Header } from '@/components/layout/header';
import { PostCard } from '@/components/posts/post-card';
import { getActivePostKindBySlug } from '@/lib/db/resolve-post-kind';
import { notFound } from 'next/navigation';

type PostCardPost = ComponentProps<typeof PostCard>['post'];

async function getPosts(
  language: string,
  type: string,
): Promise<{ data: PostCardPost[] }> {
  const baseUrl = process.env.APP_URL || 'http://localhost:3000';
  const res = await fetch(
    `${baseUrl}/api/posts?type=${encodeURIComponent(type)}&language=${language}`,
    {
      cache: 'no-store',
    },
  );
  if (!res.ok) return { data: [] };
  return (await res.json()) as { data: PostCardPost[] };
}

export default async function KindListPage({
  params,
}: {
  params: Promise<{ locale: string; kind: string }>;
}) {
  const { locale, kind } = await params;
  const meta = await getActivePostKindBySlug(kind.toLowerCase());
  if (!meta) {
    notFound();
  }

  const t = await getTranslations('kindList');
  const { data: posts } = await getPosts(locale, meta.slug);
  const title = locale === 'vi' ? meta.labelVi : meta.labelEn;

  return (
    <div className="min-h-screen bg-[#fafaf9] text-slate-900">
      <Header />
      <main className="container mx-auto max-w-6xl px-4 py-14">
        <header className="border-b border-slate-200 pb-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">
            {meta.slug}
          </p>
          <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight text-slate-950">
            {title}
          </h1>
          <p className="mt-3 text-sm text-slate-600">
            {meta.supportsChapters ? t('leadSerialized') : t('leadStandalone')}
          </p>
        </header>

        {posts.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        ) : (
          <p className="mt-12 text-center text-sm text-slate-600">{t('noPosts')}</p>
        )}
      </main>
    </div>
  );
}
