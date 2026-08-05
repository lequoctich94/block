import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { Header } from '@/components/layout/header';
import { PostContent } from '@/components/posts/post-content';
import { PostViewTracker } from '@/components/posts/post-view-tracker';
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

async function getChapter(
  storySlug: string,
  chapterSlug: string,
  language: string,
) {
  const baseUrl = process.env.APP_URL || 'http://localhost:3000';
  const res = await fetch(
    `${baseUrl}/api/fiction/${storySlug}/chapters/${chapterSlug}?language=${language}`,
    { cache: 'no-store' },
  );
  if (!res.ok) return null;
  const json = (await res.json()) as { data?: unknown };
  return json.data ?? null;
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

export default async function KindChapterPage({
  params,
}: {
  params: Promise<{
    slug: string;
    chapterSlug: string;
    locale: string;
    kind: string;
  }>;
}) {
  const { slug, chapterSlug, locale, kind: kindParam } = await params;
  const t = await getTranslations('chapter');

  const kindMeta = await getActivePostKindBySlug(kindParam.toLowerCase());
  if (!kindMeta || !kindMeta.supportsChapters) {
    notFound();
  }

  const kindTitle = locale === 'vi' ? kindMeta.labelVi : kindMeta.labelEn;

  const story = await getPost(slug, locale);
  if (!story || story.type !== kindMeta.slug) {
    notFound();
  }

  const chapter = (await getChapter(slug, chapterSlug, locale)) as {
    chapterNumber: number;
    title: string;
    content: string;
    createdAt?: string;
  } | null;
  const { data: chapters } = await getChapters(slug, locale);

  if (!chapter) {
    notFound();
  }

  const crumb = 'text-sm text-slate-600 hover:text-slate-950 hover:underline';

  return (
    <div className="min-h-screen bg-[#fafaf9] text-slate-900">
      <PostViewTracker slug={slug} />
      <Header />
      <main className="container mx-auto max-w-4xl px-4 py-14">
        <nav aria-label="Breadcrumb" className="mb-8">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-600">
            <li>
              <Link href={`/${locale}/${kindMeta.slug}`} className={crumb}>
                {kindTitle}
              </Link>
            </li>
            <li aria-hidden className="select-none text-slate-400">
              /
            </li>
            <li>
              <Link href={`/${locale}/${kindMeta.slug}/${slug}`} className={crumb}>
                {story.translation.title}
              </Link>
            </li>
            <li aria-hidden className="select-none text-slate-400">
              /
            </li>
            <li className="font-medium text-slate-900" aria-current="page">
              {t('chapterLabel', { n: chapter.chapterNumber })}
            </li>
          </ol>
        </nav>

        <div className="mb-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
            {t('chapterLabel', { n: chapter.chapterNumber })}
          </p>
          <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight text-slate-950">
            {chapter.title}
          </h1>
          <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-slate-600">
            <span className="font-medium text-slate-800">@{story.author.username}</span>
            {chapter.createdAt ? (
              <time dateTime={new Date(chapter.createdAt).toISOString()}>
                {new Date(chapter.createdAt).toLocaleDateString(locale)}
              </time>
            ) : null}
          </div>
        </div>

        {chapters.length > 0 && (
          <ChapterNavigation
            kindSlug={kindMeta.slug}
            storySlug={slug}
            chapters={chapters}
            currentChapterNumber={chapter.chapterNumber}
          />
        )}

        <div className="rounded-lg border border-slate-200 bg-white p-8 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <PostContent content={chapter.content} />
        </div>

        {chapters.length > 0 && (
          <div className="mt-10">
            <ChapterNavigation
              kindSlug={kindMeta.slug}
              storySlug={slug}
              chapters={chapters}
              currentChapterNumber={chapter.chapterNumber}
            />
          </div>
        )}
      </main>
    </div>
  );
}
