'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';

interface SearchFormProps {
  initialQuery?: string;
  initialType?: string;
  initialCategory?: string;
  initialTag?: string;
  locale: string;
}

export function SearchForm({
  initialQuery = '',
  initialType,
  initialCategory,
  initialTag,
  locale,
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
    <form onSubmit={handleSubmit} className="terminal-border rounded-lg p-4 bg-terminal-gray/20">
      <div className="flex flex-col md:flex-row gap-4">
        {/* Search Input */}
        <div className="flex-1">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-terminal-green font-mono">
              {'>'}
            </span>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search posts..."
              className="w-full pl-8 pr-4 py-2 bg-terminal-gray border border-terminal-border rounded-lg text-foreground placeholder:text-foreground/40 font-mono focus:outline-none focus:border-terminal-green transition-colors"
            />
          </div>
        </div>

        {/* Type Filter */}
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="px-4 py-2 bg-terminal-gray border border-terminal-border rounded-lg text-foreground font-mono text-sm focus:outline-none focus:border-terminal-cyan transition-colors"
        >
          <option value="">All Types</option>
          <option value="science">Science</option>
          <option value="fiction">Fiction</option>
        </select>

        {/* Submit Button */}
        <button
          type="submit"
          className="px-6 py-2 bg-terminal-green text-background rounded-lg font-mono text-sm font-bold hover:bg-terminal-cyan transition-colors"
        >
          Search
        </button>
      </div>
    </form>
  );
}
