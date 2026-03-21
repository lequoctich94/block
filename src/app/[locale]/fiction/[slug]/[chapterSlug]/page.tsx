import { getTranslations } from 'next-intl/server';
import { Header } from '@/components/layout/header';
import { PostContent } from '@/components/posts/post-content';
import { ChapterNavigation } from '@/components/fiction/chapter-navigation';
import { notFound } from 'next/navigation';

async function getStory(slug: string, language: string) {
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
  language: string
) {
  const baseUrl = process.env.APP_URL || 'http://localhost:3000';
  const res = await fetch(
    `${baseUrl}/api/fiction/${storySlug}/chapters/${chapterSlug}?language=${language}`,
    {
      cache: 'no-store',
    }
  );
  if (!res.ok) return null;
  return res.json();
}

async function getChapters(storySlug: string, language: string) {
  const baseUrl = process.env.APP_URL || 'http://localhost:3000';
  const res = await fetch(
    `${baseUrl}/api/fiction/${storySlug}/chapters?language=${language}`,
    {
      cache: 'no-store',
    }
  );
  if (!res.ok) return { data: [] };
  return res.json();
}

export default async function FictionChapterPage({
  params,
}: {
  params: Promise<{ slug: string; chapterSlug: string; locale: string }>;
}) {
  const { slug, chapterSlug, locale } = await params;
  const story = await getStory(slug, locale);
  const chapter = await getChapter(slug, chapterSlug, locale);
  const { data: chapters } = await getChapters(slug, locale);

  if (!story || !chapter) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto max-w-4xl px-4 py-12">
        {/* Breadcrumb */}
        <div className="mb-6">
          <nav className="flex items-center gap-2 text-sm text-foreground/60 font-mono">
            <a href={`/${locale}/fiction`} className="hover:text-terminal-cyan">
              /fiction
            </a>
            <span>{'>'}</span>
            <a
              href={`/${locale}/fiction/${slug}`}
              className="hover:text-terminal-cyan"
            >
              {story.translation.title}
            </a>
            <span>{'>'}</span>
            <span className="text-terminal-green">Chapter {chapter.chapterNumber}</span>
          </nav>
        </div>

        {/* Chapter Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-terminal-cyan font-mono text-sm">
              {'>'} Chapter {chapter.chapterNumber}
            </span>
          </div>
          <h1 className="text-4xl font-bold text-terminal-cyan mb-4">
            {chapter.title}
          </h1>
          <div className="flex items-center gap-4 text-sm text-foreground/60">
            <span className="font-mono">@{story.author.username}</span>
            {chapter.createdAt && (
              <time className="font-mono">
                {new Date(chapter.createdAt).toLocaleDateString(locale)}
              </time>
            )}
          </div>
        </div>

        {/* Chapter Navigation */}
        {chapters.length > 0 && (
          <ChapterNavigation
            storySlug={slug}
            chapters={chapters}
            currentChapterNumber={chapter.chapterNumber}
          />
        )}

        {/* Chapter Content */}
        <div className="terminal-border rounded-lg p-8 bg-terminal-gray/20">
          <PostContent content={chapter.content} />
        </div>

        {/* Bottom Navigation */}
        {chapters.length > 0 && (
          <div className="mt-8">
            <ChapterNavigation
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
