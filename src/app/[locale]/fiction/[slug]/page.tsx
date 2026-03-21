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

async function getChapters(slug: string, language: string) {
  const baseUrl = process.env.APP_URL || 'http://localhost:3000';
  const res = await fetch(
    `${baseUrl}/api/fiction/${slug}/chapters?language=${language}`,
    {
      cache: 'no-store',
    }
  );
  if (!res.ok) return { data: [] };
  return res.json();
}

export default async function FictionStoryPage({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}) {
  const { slug, locale } = await params;
  const story = await getStory(slug, locale);
  const { data: chapters } = await getChapters(slug, locale);

  if (!story || story.type !== 'fiction') {
    notFound();
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto max-w-4xl px-4 py-12">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-terminal-cyan font-mono text-sm">
              {'>'} fiction
            </span>
          </div>
          <h1 className="text-4xl font-bold text-terminal-cyan mb-4">
            {story.translation.title}
          </h1>
          {story.translation.excerpt && (
            <p className="text-foreground/70 text-lg mb-6">
              {story.translation.excerpt}
            </p>
          )}
          <div className="flex items-center gap-4 text-sm text-foreground/60">
            <span className="font-mono">@{story.author.username}</span>
            {story.translation.readingTime && (
              <span className="font-mono">{story.translation.readingTime} min read</span>
            )}
            {story.publishedAt && (
              <time className="font-mono">
                {new Date(story.publishedAt).toLocaleDateString(locale)}
              </time>
            )}
            {chapters.length > 0 && (
              <span className="font-mono text-terminal-green">
                {chapters.length} chapters
              </span>
            )}
          </div>
        </div>

        {/* Tags & Categories */}
        {(story.categories?.length > 0 || story.tags?.length > 0) && (
          <div className="flex flex-wrap gap-2 mb-8">
            {story.categories?.map((cat: any) => (
              <span
                key={cat.id}
                className="px-3 py-1 bg-terminal-gray border border-terminal-border rounded-full text-terminal-cyan text-xs font-mono"
              >
                {cat.name}
              </span>
            ))}
            {story.tags?.map((tag: any) => (
              <span
                key={tag.id}
                className="px-3 py-1 bg-terminal-gray border border-terminal-border rounded-full text-terminal-green text-xs font-mono"
              >
                #{tag.name}
              </span>
            ))}
          </div>
        )}

        {/* Chapter Navigation */}
        {chapters.length > 0 && (
          <ChapterNavigation
            storySlug={slug}
            chapters={chapters}
          />
        )}

        {/* Story Introduction */}
        <div className="terminal-border rounded-lg p-8 bg-terminal-gray/20 mb-8">
          <h2 className="text-2xl font-bold text-terminal-cyan mb-4 font-mono">
            {'>'} Story Introduction
          </h2>
          <PostContent content={story.translation.content} />
        </div>

        {/* Chapters List */}
        {chapters.length > 0 && (
          <div className="terminal-border rounded-lg p-6 bg-terminal-gray/20">
            <h2 className="text-xl font-bold text-terminal-cyan mb-4 font-mono">
              {'>'} Chapters
            </h2>
            <div className="space-y-2">
              {chapters.map((chapter: any) => (
                <a
                  key={chapter.id}
                  href={`/${locale}/fiction/${slug}/${chapter.slug}`}
                  className="block p-3 rounded bg-terminal-gray/30 hover:bg-terminal-gray/50 border border-terminal-border hover:border-terminal-cyan transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-terminal-green group-hover:text-terminal-cyan">
                      Chapter {chapter.chapterNumber}: {chapter.title}
                    </span>
                    <span className="text-terminal-cyan opacity-0 group-hover:opacity-100 transition-opacity">
                      {'>'}
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
