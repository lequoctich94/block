import type { ReactNode } from 'react';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { Header } from '@/components/layout/header';
import { PostContent } from '@/components/posts/post-content';
import { ChapterNavigation } from '@/components/fiction/chapter-navigation';
import { notFound } from 'next/navigation';
import { getActivePostKindBySlug } from '@/lib/db/resolve-post-kind';

async function getPost(slug: string, language: string) {
  const baseUrl = process.env.APP_URL || 'http://localhost:3000';
  const res = await fetch(`${baseUrl}/api/posts/${slug}?language=${language}`, {
    cache: 'no-store',
  });
  if (!res.ok) return null;
  return res.json();
}

async function getChapters(storySlug: string, language: string) {
  const baseUrl = process.env.APP_URL || 'http://localhost:3000';
  const res = await fetch(
    `${baseUrl}/api/fiction/${storySlug}/chapters?language=${language}`,
    { cache: 'no-store' },
  );
  if (!res.ok) return { data: [] };
  return res.json();
}

function tagPill(kind: 'cat' | 'tag', children: ReactNode) {
  const base =
    'rounded-full border px-3 py-1 text-xs font-medium ' +
    (kind === 'cat'
      ? 'border-slate-200 bg-slate-50 text-slate-700'
      : 'border-slate-200 bg-white text-slate-600');
  return <span className={base}>{children}</span>;
}

export default async function KindPostDetailPage({
  params,
}: {
  params: Promise<{ slug: string; locale: string; kind: string }>;
}) {
  const { slug, locale, kind: kindParam } = await params;
  const t = await getTranslations('postDetail');

  const kindMeta = await getActivePostKindBySlug(kindParam.toLowerCase());
  if (!kindMeta) {
    notFound();
  }

  const post = await getPost(slug, locale);
  if (!post || post.type !== kindMeta.slug) {
    notFound();
  }

  const kindTitle = locale === 'vi' ? kindMeta.labelVi : kindMeta.labelEn;

  if (kindMeta.supportsChapters) {
    const { data: chapters } = await getChapters(slug, locale);

    return (
      <div className="min-h-screen bg-[#fafaf9] text-slate-900">
        <Header />
        <main className="container mx-auto max-w-4xl px-4 py-14">
          <div className="mb-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              {kindTitle}
            </p>
            <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight text-slate-950">
              {post.translation.title}
            </h1>
            {post.translation.excerpt && (
              <p className="mt-4 text-lg leading-relaxed text-slate-600">
                {post.translation.excerpt}
              </p>
            )}
            <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-slate-600">
              <span className="font-medium text-slate-800">@{post.author.username}</span>
              {post.translation.readingTime ? (
                <span className="tabular-nums">
                  {t('minRead', { n: post.translation.readingTime })}
                </span>
              ) : null}
              {post.publishedAt ? (
                <time dateTime={new Date(post.publishedAt).toISOString()}>
                  {new Date(post.publishedAt).toLocaleDateString(locale)}
                </time>
              ) : null}
              {chapters.length > 0 ? (
                <span className="tabular-nums text-slate-500">
                  {t('chapterCount', { n: chapters.length })}
                </span>
              ) : null}
            </div>
          </div>

          {(post.categories?.length > 0 || post.tags?.length > 0) && (
            <div className="mb-8 flex flex-wrap gap-2">
              {post.categories?.map((cat: { id: string; name: string }) => (
                <span key={cat.id}>{tagPill('cat', cat.name)}</span>
              ))}
              {post.tags?.map((tag: { id: string; name: string }) => (
                <span key={tag.id}>{tagPill('tag', `#${tag.name}`)}</span>
              ))}
            </div>
          )}

          {chapters.length > 0 && (
            <ChapterNavigation
              kindSlug={kindMeta.slug}
              storySlug={slug}
              chapters={chapters}
            />
          )}

          <div className="mb-10 rounded-lg border border-slate-200 bg-white p-8 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <h2 className="mb-6 font-serif text-2xl font-medium text-slate-900">
              {t('introduction')}
            </h2>
            <PostContent content={post.translation.content} />
          </div>

          {chapters.length > 0 && (
            <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <h2 className="mb-4 font-serif text-xl font-medium text-slate-900">
                {t('chapters')}
              </h2>
              <div className="space-y-2">
                {chapters.map(
                  (chapter: {
                    id: string;
                    chapterNumber: number;
                    slug: string;
                    title: string;
                  }) => (
                    <Link
                      key={chapter.id}
                      href={`/${locale}/${kindMeta.slug}/${slug}/${chapter.slug}`}
                      className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 bg-[#fafaf9] px-4 py-3 text-left transition-colors hover:border-slate-300 hover:bg-white"
                    >
                      <span className="text-sm font-medium text-slate-900">
                        {t('chapterN', { n: chapter.chapterNumber })}: {chapter.title}
                      </span>
                      <span className="shrink-0 text-xs font-semibold text-slate-500" aria-hidden>
                        →
                      </span>
                    </Link>
                  ),
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafaf9] text-slate-900">
      <Header />
      <main className="container mx-auto max-w-4xl px-4 py-14">
        <div className="mb-10">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-700">
              {post.type}
            </span>
            {post.translation.difficultyLevel ? (
              <span className="rounded border border-slate-300 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                {post.translation.difficultyLevel}
              </span>
            ) : null}
          </div>
          <h1 className="font-serif text-4xl font-medium tracking-tight text-slate-950">
            {post.translation.title}
          </h1>
          {post.translation.excerpt && (
            <p className="mt-4 text-lg leading-relaxed text-slate-600">
              {post.translation.excerpt}
            </p>
          )}
          <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-slate-600">
            <span className="font-medium text-slate-800">@{post.author.username}</span>
            {post.translation.readingTime ? (
              <span className="tabular-nums">
                {t('minRead', { n: post.translation.readingTime })}
              </span>
            ) : null}
            {post.publishedAt ? (
              <time dateTime={new Date(post.publishedAt).toISOString()}>
                {new Date(post.publishedAt).toLocaleDateString(locale)}
              </time>
            ) : null}
          </div>
        </div>

        {(post.categories?.length > 0 || post.tags?.length > 0) && (
          <div className="mb-8 flex flex-wrap gap-2">
            {post.categories?.map((cat: { id: string; name: string }) => (
              <span key={cat.id}>{tagPill('cat', cat.name)}</span>
            ))}
            {post.tags?.map((tag: { id: string; name: string }) => (
              <span key={tag.id}>{tagPill('tag', `#${tag.name}`)}</span>
            ))}
          </div>
        )}

        <div className="rounded-lg border border-slate-200 bg-white p-8 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <PostContent content={post.translation.content} />
        </div>
      </main>
    </div>
  );
}
