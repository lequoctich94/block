'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';

interface KindOption {
  slug: string;
  label: string;
}

interface SearchFiltersProps {
  kindOptions?: KindOption[];
  categories: Array<{ id: string; slug: string; name: string }>;
  tags: Array<{ id: string; slug: string; name: string }>;
  currentType?: string;
  currentCategory?: string;
  currentTag?: string;
  locale: string;
  /** Preserves the text query when switching filters */
  currentQuery?: string;
}

export function SearchFilters({
  kindOptions = [],
  categories,
  tags,
  currentType,
  currentCategory,
  currentTag,
  locale,
  currentQuery = '',
}: SearchFiltersProps) {
  const t = useTranslations('search');

  const buildFilterUrl = (updates: {
    type?: string | null;
    category?: string | null;
    tag?: string | null;
  }) => {
    const params = new URLSearchParams();
    if (currentQuery.trim()) params.set('q', currentQuery.trim());
    if (updates.type) params.append('type', updates.type);
    if (updates.category) params.append('category', updates.category);
    if (updates.tag) params.append('tag', updates.tag);
    const qs = params.toString();
    return qs ? `/${locale}/search?${qs}` : `/${locale}/search`;
  };

  const chipBase =
    'rounded-full border px-3 py-1 text-xs font-medium transition-colors';
  const chipInactive = `${chipBase} border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50`;
  const chipActive = `${chipBase} border-slate-800 bg-slate-900 text-white`;

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
        {t('activeFilters')}
      </p>

      <div className="mb-4 flex flex-wrap gap-2">
        <Link
          href={buildFilterUrl({ type: null, category: currentCategory || null, tag: currentTag || null })}
          className={!currentType ? chipActive : chipInactive}
        >
          {t('allTypes')}
        </Link>
        {kindOptions.map((k) => (
          <Link
            key={k.slug}
            href={buildFilterUrl({
              type: k.slug,
              category: currentCategory || null,
              tag: currentTag || null,
            })}
            className={currentType === k.slug ? chipActive : chipInactive}
          >
            {k.label}
          </Link>
        ))}
      </div>

      {categories.length > 0 && (
        <div className="mb-4">
          <p className="mb-2 text-xs font-semibold text-slate-700">{t('categories')}</p>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={buildFilterUrl({
                  type: currentType || null,
                  category: currentCategory === cat.slug ? null : cat.slug,
                  tag: currentTag || null,
                })}
                className={
                  currentCategory === cat.slug
                    ? `${chipBase} border-slate-600 bg-slate-700 text-white`
                    : chipInactive
                }
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {tags.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-semibold text-slate-700">{t('tags')}</p>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Link
                key={tag.id}
                href={buildFilterUrl({
                  type: currentType || null,
                  category: currentCategory || null,
                  tag: currentTag === tag.slug ? null : tag.slug,
                })}
                className={
                  currentTag === tag.slug
                    ? `${chipBase} border-slate-600 bg-slate-700 text-white`
                    : chipInactive
                }
              >
                #{tag.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
