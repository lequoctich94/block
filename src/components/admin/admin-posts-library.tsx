'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { AdminPostDeleteButton } from '@/components/admin/admin-post-delete-button';

export type AdminPostKindOption = {
  slug: string;
  label: string;
  supportsChapters: boolean;
};

export type AdminPostListItem = {
  id: string;
  slug: string;
  type: string;
  status: 'draft' | 'published' | 'archived';
  featuredImageUrl: string | null;
  isSpotlight: boolean;
  isHomeFeatured: boolean;
  homeFeaturedOrder: number | null;
  viewCount: number;
  publishedAt: string | null;
  title: string;
  excerpt: string | null;
  readingTime: number | null;
  authorUsername: string;
};

type AdminPostsLibraryProps = {
  locale: string;
  posts: AdminPostListItem[];
  kinds: AdminPostKindOption[];
  labels: {
    searchPlaceholder: string;
    allTypes: string;
    allStatuses: string;
    statusDraft: string;
    statusPublished: string;
    statusArchived: string;
    empty: string;
    emptyFiltered: string;
    edit: string;
    spotlight: string;
    homeFeatured: string;
    noImage: string;
    readingMinutes: string;
    views: string;
    mediaLibrary: string;
    count: string;
  };
};

const statusStyles: Record<AdminPostListItem['status'], string> = {
  draft: 'border-slate-200 bg-slate-100 text-slate-700',
  published: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  archived: 'border-amber-200 bg-amber-50 text-amber-800',
};

export function AdminPostsLibrary({
  locale,
  posts,
  kinds,
  labels,
}: AdminPostsLibraryProps) {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (typeFilter !== 'all' && post.type !== typeFilter) return false;
      if (statusFilter !== 'all' && post.status !== statusFilter) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.slug.toLowerCase().includes(q) ||
        post.excerpt?.toLowerCase().includes(q)
      );
    });
  }, [posts, query, typeFilter, statusFilter]);

  const statusLabel = (status: AdminPostListItem['status']) => {
    if (status === 'draft') return labels.statusDraft;
    if (status === 'published') return labels.statusPublished;
    return labels.statusArchived;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:flex-wrap sm:items-center">
        <input
          type="search"
          value={query}
          onChange={(ev) => setQuery(ev.target.value)}
          placeholder={labels.searchPlaceholder}
          className="min-w-[200px] flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"
        />
        <select
          value={typeFilter}
          onChange={(ev) => setTypeFilter(ev.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:border-slate-400 focus:outline-none"
        >
          <option value="all">{labels.allTypes}</option>
          {kinds.map((k) => (
            <option key={k.slug} value={k.slug}>
              {k.label}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(ev) => setStatusFilter(ev.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:border-slate-400 focus:outline-none"
        >
          <option value="all">{labels.allStatuses}</option>
          <option value="draft">{labels.statusDraft}</option>
          <option value="published">{labels.statusPublished}</option>
          <option value="archived">{labels.statusArchived}</option>
        </select>
        <Link
          href={`/${locale}/admin/media`}
          className="rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-center text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100"
        >
          {labels.mediaLibrary}
        </Link>
      </div>

      <p className="text-xs text-slate-500">
        {labels.count.replace('{count}', String(filtered.length))}
      </p>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white px-8 py-14 text-center text-sm text-slate-600">
          {posts.length === 0 ? labels.empty : labels.emptyFiltered}
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((post) => (
            <li
              key={post.id}
              className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-shadow hover:shadow-md"
            >
              <div className="relative aspect-[16/10] bg-gradient-to-br from-slate-100 to-slate-200">
                {post.featuredImageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={post.featuredImageUrl}
                    alt=""
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-slate-400">
                    {labels.noImage}
                  </div>
                )}
                <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                  <span className="rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-700 shadow-sm">
                    {post.type}
                  </span>
                  {post.isSpotlight ? (
                    <span className="rounded-full bg-slate-900 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white shadow-sm">
                      {labels.spotlight}
                    </span>
                  ) : null}
                  {post.isHomeFeatured ? (
                    <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white shadow-sm">
                      {labels.homeFeatured}
                      {post.homeFeaturedOrder != null ? ` #${post.homeFeaturedOrder}` : ''}
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded border px-2 py-0.5 text-[11px] font-medium ${statusStyles[post.status]}`}
                  >
                    {statusLabel(post.status)}
                  </span>
                  <span className="rounded border border-slate-200 px-2 py-0.5 text-[11px] text-slate-600">
                    {labels.views.replace('{count}', String(post.viewCount))}
                  </span>
                  {post.readingTime != null ? (
                    <span className="ml-auto text-[11px] text-slate-500">
                      {labels.readingMinutes.replace('{n}', String(post.readingTime))}
                    </span>
                  ) : null}
                </div>

                <h3 className="line-clamp-2 font-serif text-lg font-medium leading-snug text-slate-900">
                  {post.title}
                </h3>

                {post.excerpt ? (
                  <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-600">
                    {post.excerpt}
                  </p>
                ) : (
                  <div className="flex-1" />
                )}

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <p className="truncate text-xs text-slate-500">
                    {post.slug} · @{post.authorUsername}
                  </p>
                  <div className="flex shrink-0 items-center gap-2">
                    <Link
                      href={`/${locale}/admin/posts/${post.id}/edit`}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50"
                    >
                      {labels.edit}
                    </Link>
                    <AdminPostDeleteButton
                      locale={locale as 'vi' | 'en'}
                      postId={post.id}
                      postSlug={post.slug}
                      postType={post.type}
                    />
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
