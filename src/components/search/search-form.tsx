'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';

interface KindFilterOption {
  slug: string;
  label: string;
}

interface SearchFormProps {
  initialQuery?: string;
  initialType?: string;
  initialCategory?: string;
  initialTag?: string;
  locale: string;
  kindOptions?: KindFilterOption[];
  placeholder?: string;
  submitLabel?: string;
  allTypesLabel?: string;
}

export function SearchForm({
  initialQuery = '',
  initialType,
  initialCategory,
  initialTag,
  locale,
  kindOptions = [],
  placeholder = 'Search posts…',
  submitLabel = 'Search',
  allTypesLabel = 'All kinds',
}: SearchFormProps) {
  const [query, setQuery] = useState(initialQuery);
  const [type, setType] = useState(initialType || '');
  const router = useRouter();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.append('q', query.trim());
    if (type) params.append('type', type);
    if (initialCategory) params.append('category', initialCategory);
    if (initialTag) params.append('tag', initialTag);

    router.push(`/${locale}/search?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
    >
      <div className="flex flex-col gap-4 md:flex-row">
        <div className="flex-1">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            className="w-full rounded-lg border border-slate-200 bg-[#fafaf9] px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
          />
        </div>

        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200 md:min-w-[11rem]"
        >
          <option value="">{allTypesLabel}</option>
          {kindOptions.map((k) => (
            <option key={k.slug} value={k.slug}>
              {k.label}
            </option>
          ))}
        </select>

        <button
          type="submit"
          className="rounded-lg border border-slate-800 bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
