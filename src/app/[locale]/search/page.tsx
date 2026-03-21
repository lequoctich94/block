import { getTranslations } from 'next-intl/server';
import { Header } from '@/components/layout/header';
import { PostCard } from '@/components/posts/post-card';
import { SearchForm } from '@/components/search/search-form';
import { SearchFilters } from '@/components/search/search-filters';

async function getSearchResults(
  q: string,
  type: string | null,
  category: string | null,
  tag: string | null,
  language: string,
  page: number = 1
) {
  const baseUrl = process.env.APP_URL || 'http://localhost:3000';
  const params = new URLSearchParams({
    q: q || '',
    language,
    page: page.toString(),
    limit: '12',
  });

  if (type) params.append('type', type);
  if (category) params.append('category', category);
  if (tag) params.append('tag', tag);

  const res = await fetch(`${baseUrl}/api/search?${params.toString()}`, {
    cache: 'no-store',
  });
  if (!res.ok) return { data: [], pagination: null, query: {} };
  return res.json();
}

async function getCategories(language: string) {
  const baseUrl = process.env.APP_URL || 'http://localhost:3000';
  const res = await fetch(`${baseUrl}/api/categories?language=${language}`, {
    cache: 'no-store',
  });
  if (!res.ok) return { data: [] };
  return res.json();
}

async function getTags(language: string) {
  const baseUrl = process.env.APP_URL || 'http://localhost:3000';
  const res = await fetch(`${baseUrl}/api/tags?language=${language}`, {
    cache: 'no-store',
  });
  if (!res.ok) return { data: [] };
  return res.json();
}

export default async function SearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    q?: string;
    type?: string;
    category?: string;
    tag?: string;
    page?: string;
  }>;
}) {
  const { locale } = await params;
  const {
    q = '',
    type,
    category,
    tag,
    page = '1',
  } = await searchParams;

  const { data: results, pagination, query: searchQuery } =
    await getSearchResults(q, type || null, category || null, tag || null, locale, parseInt(page));
  const { data: categories } = await getCategories(locale);
  const { data: tags } = await getTags(locale);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto max-w-6xl px-4 py-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-terminal-green mb-4 font-mono">
            {'>'} /search
          </h1>
          <p className="text-foreground/70 text-lg">
            Tìm kiếm bài viết và truyện
          </p>
        </div>

        {/* Search Form */}
        <div className="mb-8">
          <SearchForm
            initialQuery={q}
            initialType={type}
            initialCategory={category}
            initialTag={tag}
            locale={locale}
          />
        </div>

        {/* Filters */}
        {(q || type || category || tag) && (
          <div className="mb-6">
            <SearchFilters
              categories={categories}
              tags={tags}
              currentType={type}
              currentCategory={category}
              currentTag={tag}
              locale={locale}
            />
          </div>
        )}

        {/* Results */}
        {q || type || category || tag ? (
          <>
            <div className="mb-6">
              <p className="text-foreground/60 font-mono text-sm">
                {'>'} Found {pagination?.total || 0} results
                {q && ` for "${q}"`}
              </p>
            </div>

            {results.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                  {results.map((post: any) => (
                    <PostCard key={post.id} post={post} />
                  ))}
                </div>

                {/* Pagination */}
                {pagination && pagination.totalPages > 1 && (
                  <div className="flex items-center justify-center gap-4">
                    {pagination.page > 1 && (
                      <a
                        href={`/${locale}/search?${new URLSearchParams({
                          ...searchQuery,
                          page: (pagination.page - 1).toString(),
                        }).toString()}`}
                        className="px-4 py-2 bg-terminal-gray border border-terminal-border rounded-lg text-terminal-green hover:text-terminal-cyan transition-colors font-mono text-sm"
                      >
                        {'<'} Prev
                      </a>
                    )}
                    <span className="text-foreground/60 font-mono text-sm">
                      Page {pagination.page} / {pagination.totalPages}
                    </span>
                    {pagination.page < pagination.totalPages && (
                      <a
                        href={`/${locale}/search?${new URLSearchParams({
                          ...searchQuery,
                          page: (pagination.page + 1).toString(),
                        }).toString()}`}
                        className="px-4 py-2 bg-terminal-gray border border-terminal-border rounded-lg text-terminal-green hover:text-terminal-cyan transition-colors font-mono text-sm"
                      >
                        Next {'>'}
                      </a>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12 terminal-border rounded-lg">
                <p className="text-foreground/60 font-mono">
                  {'>'} No results found
                </p>
                <p className="text-foreground/40 font-mono text-sm mt-2">
                  Try different keywords or filters
                </p>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12 terminal-border rounded-lg">
            <p className="text-foreground/60 font-mono mb-4">
              {'>'} Enter search query to begin
            </p>
            <p className="text-foreground/40 font-mono text-sm">
              Search by title, content, category, or tag
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
