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
    viewCount?: number;
    author: {
      id: string;
      username: string;
      avatarUrl: string | null;
    };
  };
}

export function PostCard({ post }: PostCardProps) {
  const locale = useLocale();
  const t = useTranslations('postCard');

  return (
    <Link href={`/${locale}/${post.type}/${post.slug}`}>
      <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors hover:border-slate-300 hover:bg-slate-50/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2">
        {post.featuredImageUrl ? (
          <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.featuredImageUrl}
              alt=""
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </div>
        ) : null}

        <div className="flex flex-1 flex-col p-6">
          <div className="mb-4 flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-slate-500">
            <span className="font-medium normal-case tracking-normal text-slate-700">
              {post.type}
            </span>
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
        </div>
      </article>
    </Link>
  );
}
