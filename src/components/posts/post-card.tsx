'use client';

import Link from 'next/link';
import { useLocale } from 'next-intl';
import type { Post } from '@/lib/db/types';

interface PostCardProps {
  post: {
    id: string;
    slug: string;
    type: 'science' | 'fiction';
    featuredImageUrl: string | null;
    publishedAt: Date | null;
    title: string;
    excerpt: string | null;
    readingTime: number | null;
    difficultyLevel?: 'beginner' | 'intermediate' | 'advanced' | null;
    author: {
      id: string;
      username: string;
      avatarUrl: string | null;
    };
  };
}

export function PostCard({ post }: PostCardProps) {
  const locale = useLocale();

  const difficultyColors = {
    beginner: 'text-terminal-green',
    intermediate: 'text-terminal-cyan',
    advanced: 'text-terminal-purple',
  };

  return (
    <Link href={`/${locale}/${post.type}/${post.slug}`}>
      <article className="group terminal-border rounded-lg p-6 bg-terminal-gray/30 hover:bg-terminal-gray/50 transition-all hover:terminal-glow">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="text-terminal-green font-mono text-xs">
              {'>'} {post.type}
            </span>
            {post.difficultyLevel && (
              <span
                className={`font-mono text-xs ${difficultyColors[post.difficultyLevel]}`}
              >
                [{post.difficultyLevel}]
              </span>
            )}
          </div>
          {post.readingTime && (
            <span className="text-foreground/60 font-mono text-xs">
              {post.readingTime}min
            </span>
          )}
        </div>

        {/* Title */}
        <h2 className="text-xl font-bold text-foreground mb-2 group-hover:text-terminal-green transition-colors">
          {post.title}
        </h2>

        {/* Excerpt */}
        {post.excerpt && (
          <p className="text-foreground/70 text-sm mb-4 line-clamp-2">
            {post.excerpt}
          </p>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between text-xs text-foreground/60">
          <div className="flex items-center gap-2">
            <span className="font-mono">@{post.author.username}</span>
          </div>
          {post.publishedAt && (
            <time className="font-mono">
              {new Date(post.publishedAt).toLocaleDateString(locale)}
            </time>
          )}
        </div>
      </article>
    </Link>
  );
}
