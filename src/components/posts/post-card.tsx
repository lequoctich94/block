'use client';

import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';

interface PostCardProps {
  post: {
    id: string;
    slug: string;
    type: string;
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

const difficultyTone: Record<'beginner' | 'intermediate' | 'advanced', string> =
  {
    beginner: 'border-slate-300 text-slate-600',
    intermediate: 'border-slate-400 text-slate-700',
    advanced: 'border-slate-500 text-slate-800',
  };

export function PostCard({ post }: PostCardProps) {
  const locale = useLocale();
  const t = useTranslations('postCard');

  const difficultyLabel =
    post.difficultyLevel &&
    ({
      beginner: t('difficultyBeginner'),
      intermediate: t('difficultyIntermediate'),
      advanced: t('difficultyAdvanced'),
    }[post.difficultyLevel]);

  return (
    <Link href={`/${locale}/${post.type}/${post.slug}`}>
      <article className="group flex h-full flex-col rounded-lg border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors hover:border-slate-300 hover:bg-slate-50/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2">
        <div className="mb-4 flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-slate-500">
          <span className="font-medium normal-case tracking-normal text-slate-700">
            {post.type}
          </span>
          {post.difficultyLevel && difficultyLabel ? (
            <span
              className={`rounded border px-2 py-0.5 normal-case tracking-normal ${difficultyTone[post.difficultyLevel]}`}
            >
              {difficultyLabel}
            </span>
          ) : null}
          {post.readingTime != null ? (
            <span className="ml-auto whitespace-nowrap text-slate-500 normal-case tracking-normal">
              {t('readingMinutes', { n: post.readingTime })}
            </span>
          ) : null}
        </div>

        <h2 className="font-serif text-xl font-medium leading-snug text-slate-900 transition-colors group-hover:text-slate-700">
          {post.title}
        </h2>

        {post.excerpt ? (
          <p className="mt-3 line-clamp-2 flex-grow text-sm leading-relaxed text-slate-600">
            {post.excerpt}
          </p>
        ) : (
          <div className="flex-grow" />
        )}

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
          <span className="font-medium text-slate-700">@{post.author.username}</span>
          {post.publishedAt ? (
            <time dateTime={new Date(post.publishedAt).toISOString()}>
              {new Date(post.publishedAt).toLocaleDateString(locale)}
            </time>
          ) : null}
        </div>
      </article>
    </Link>
  );
}
