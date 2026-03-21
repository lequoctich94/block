'use client';

import Link from 'next/link';
import { useLocale } from 'next-intl';

interface SearchFiltersProps {
  categories: Array<{ id: string; slug: string; name: string }>;
  tags: Array<{ id: string; slug: string; name: string }>;
  currentType?: string;
  currentCategory?: string;
  currentTag?: string;
  locale: string;
}

export function SearchFilters({
  categories,
  tags,
  currentType,
  currentCategory,
  currentTag,
  locale,
}: SearchFiltersProps) {
  const buildFilterUrl = (updates: {
    type?: string | null;
    category?: string | null;
    tag?: string | null;
  }) => {
    const params = new URLSearchParams();
    if (updates.type) params.append('type', updates.type);
    if (updates.category) params.append('category', updates.category);
    if (updates.tag) params.append('tag', updates.tag);
    return `/${locale}/search?${params.toString()}`;
  };

  return (
    <div className="terminal-border rounded-lg p-4 bg-terminal-gray/20">
      <p className="text-terminal-green font-mono text-sm mb-4">
        {'>'} Active Filters:
      </p>

      <div className="flex flex-wrap gap-2 mb-4">
        {/* Type Filters */}
        <Link
          href={buildFilterUrl({ type: null, category: currentCategory || null, tag: currentTag || null })}
          className={`px-3 py-1 rounded-full text-xs font-mono transition-colors ${
            !currentType
              ? 'bg-terminal-green text-background'
              : 'bg-terminal-gray border border-terminal-border text-foreground/70 hover:text-terminal-green'
          }`}
        >
          All Types
        </Link>
        <Link
          href={buildFilterUrl({ type: 'science', category: currentCategory || null, tag: currentTag || null })}
          className={`px-3 py-1 rounded-full text-xs font-mono transition-colors ${
            currentType === 'science'
              ? 'bg-terminal-green text-background'
              : 'bg-terminal-gray border border-terminal-border text-foreground/70 hover:text-terminal-green'
          }`}
        >
          Science
        </Link>
        <Link
          href={buildFilterUrl({ type: 'fiction', category: currentCategory || null, tag: currentTag || null })}
          className={`px-3 py-1 rounded-full text-xs font-mono transition-colors ${
            currentType === 'fiction'
              ? 'bg-terminal-green text-background'
              : 'bg-terminal-gray border border-terminal-border text-foreground/70 hover:text-terminal-green'
          }`}
        >
          Fiction
        </Link>
      </div>

      {/* Categories */}
      {categories.length > 0 && (
        <div className="mb-4">
          <p className="text-terminal-cyan font-mono text-xs mb-2">Categories:</p>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={buildFilterUrl({
                  type: currentType || null,
                  category: currentCategory === cat.slug ? null : cat.slug,
                  tag: currentTag || null,
                })}
                className={`px-3 py-1 rounded-full text-xs font-mono transition-colors ${
                  currentCategory === cat.slug
                    ? 'bg-terminal-cyan text-background'
                    : 'bg-terminal-gray border border-terminal-border text-foreground/70 hover:text-terminal-cyan'
                }`}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Tags */}
      {tags.length > 0 && (
        <div>
          <p className="text-terminal-purple font-mono text-xs mb-2">Tags:</p>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Link
                key={tag.id}
                href={buildFilterUrl({
                  type: currentType || null,
                  category: currentCategory || null,
                  tag: currentTag === tag.slug ? null : tag.slug,
                })}
                className={`px-3 py-1 rounded-full text-xs font-mono transition-colors ${
                  currentTag === tag.slug
                    ? 'bg-terminal-purple text-background'
                    : 'bg-terminal-gray border border-terminal-border text-foreground/70 hover:text-terminal-purple'
                }`}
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
