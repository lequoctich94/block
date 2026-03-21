import { getTranslations } from 'next-intl/server';
import { Header } from '@/components/layout/header';
import { PostContent } from '@/components/posts/post-content';
import { notFound } from 'next/navigation';

async function getPost(slug: string, language: string) {
  const baseUrl = process.env.APP_URL || 'http://localhost:3000';
  const res = await fetch(`${baseUrl}/api/posts/${slug}?language=${language}`, {
    cache: 'no-store',
  });
  if (!res.ok) return null;
  return res.json();
}

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}) {
  const { slug, locale } = await params;
  const post = await getPost(slug, locale);

  if (!post) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto max-w-4xl px-4 py-12">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-terminal-green font-mono text-sm">
              {'>'} {post.type}
            </span>
            {post.translation.difficultyLevel && (
              <span className="text-terminal-cyan font-mono text-sm">
                [{post.translation.difficultyLevel}]
              </span>
            )}
          </div>
          <h1 className="text-4xl font-bold text-terminal-green mb-4">
            {post.translation.title}
          </h1>
          {post.translation.excerpt && (
            <p className="text-foreground/70 text-lg mb-6">
              {post.translation.excerpt}
            </p>
          )}
          <div className="flex items-center gap-4 text-sm text-foreground/60">
            <span className="font-mono">@{post.author.username}</span>
            {post.translation.readingTime && (
              <span className="font-mono">{post.translation.readingTime} min read</span>
            )}
            {post.publishedAt && (
              <time className="font-mono">
                {new Date(post.publishedAt).toLocaleDateString(locale)}
              </time>
            )}
          </div>
        </div>

        {/* Tags & Categories */}
        {(post.categories?.length > 0 || post.tags?.length > 0) && (
          <div className="flex flex-wrap gap-2 mb-8">
            {post.categories?.map((cat: any) => (
              <span
                key={cat.id}
                className="px-3 py-1 bg-terminal-gray border border-terminal-border rounded-full text-terminal-cyan text-xs font-mono"
              >
                {cat.name}
              </span>
            ))}
            {post.tags?.map((tag: any) => (
              <span
                key={tag.id}
                className="px-3 py-1 bg-terminal-gray border border-terminal-border rounded-full text-terminal-green text-xs font-mono"
              >
                #{tag.name}
              </span>
            ))}
          </div>
        )}

        {/* Content */}
        <div className="terminal-border rounded-lg p-8 bg-terminal-gray/20">
          <PostContent content={post.translation.content} />
        </div>
      </main>
    </div>
  );
}
