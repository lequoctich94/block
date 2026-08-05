import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { Header } from '@/components/layout/header';
import { PostCard } from '@/components/posts/post-card';
import { PostSpotlight } from '@/components/posts/post-spotlight';
import { getHomeFeaturedPosts, getSpotlightPost, listActiveKinds } from '@/lib/posts/home-posts';
import { getLatestHomePosts, getMostViewedHomePosts } from '@/lib/posts/post-views';

function PostGrid({
  posts,
}: {
  posts: Awaited<ReturnType<typeof getLatestHomePosts>>;
}) {
  return (
    <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const t = await getTranslations('home');
  const { locale } = await params;
  const spotlightPost = await getSpotlightPost(locale);
  const excludeIds = spotlightPost ? [spotlightPost.id] : [];

  const mostViewedPosts = await getMostViewedHomePosts(locale, 4, excludeIds);
  const mostViewedIds = mostViewedPosts.map((post) => post.id);
  const featuredPosts = await getHomeFeaturedPosts(locale, 4, excludeIds);
  const featuredIds = featuredPosts.map((post) => post.id);
  const latestExcludeIds = [...excludeIds, ...mostViewedIds, ...featuredIds];
  const latestPosts = await getLatestHomePosts(locale, 6, latestExcludeIds);
  const kinds = await listActiveKinds();
  const isVi = locale === 'vi';

  const hasAnyPosts =
    Boolean(spotlightPost) ||
    mostViewedPosts.length > 0 ||
    featuredPosts.length > 0 ||
    latestPosts.length > 0;

  return (
    <div className="min-h-screen bg-[#fafaf9] text-slate-900">
      <Header />
      <main className="container mx-auto max-w-6xl px-4 py-14 sm:py-16">
        {spotlightPost ? (
          <PostSpotlight post={spotlightPost} locale={locale} />
        ) : null}

        {mostViewedPosts.length > 0 ? (
          <section aria-labelledby="home-most-viewed" className="mb-16">
            <h2
              id="home-most-viewed"
              className="font-serif text-2xl font-medium tracking-tight text-slate-900"
            >
              {t('mostViewedHeading')}
            </h2>
            <PostGrid posts={mostViewedPosts} />
          </section>
        ) : null}

        {featuredPosts.length > 0 ? (
          <section aria-labelledby="home-featured" className="mb-16">
            <h2
              id="home-featured"
              className="font-serif text-2xl font-medium tracking-tight text-slate-900"
            >
              {t('featuredArticlesHeading')}
            </h2>
            <PostGrid posts={featuredPosts} />
          </section>
        ) : null}

        {latestPosts.length > 0 ? (
          <section aria-labelledby="home-latest" className="mb-16">
            <h2
              id="home-latest"
              className="font-serif text-2xl font-medium tracking-tight text-slate-900"
            >
              {t('latestHeading')}
            </h2>
            <PostGrid posts={latestPosts} />
          </section>
        ) : !hasAnyPosts ? (
          <section aria-labelledby="home-latest">
            <h2
              id="home-latest"
              className="font-serif text-2xl font-medium tracking-tight text-slate-900"
            >
              {t('latestHeading')}
            </h2>
            <div className="mt-8 rounded-lg border border-dashed border-slate-300 bg-white px-8 py-14 text-center">
              <p className="text-sm leading-relaxed text-slate-600">{t('noPosts')}</p>
              <p className="mt-3 font-mono text-xs text-slate-500">{t('noPostsHint')}</p>
            </div>
          </section>
        ) : null}

        <section aria-labelledby="home-sections" className="mt-16 border-t border-slate-200 pt-14">
          <h2
            id="home-sections"
            className="font-serif text-2xl font-medium tracking-tight text-slate-900"
          >
            {t('sectionsHeading')}
          </h2>
          <p className="mt-2 max-w-xl text-sm text-slate-600">{t('sectionsLead')}</p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {kinds.map((k) => {
              const label = isVi ? k.labelVi : k.labelEn;
              return (
                <li key={k.slug}>
                  <Link
                    href={`/${locale}/${k.slug}`}
                    className="group flex flex-col rounded-lg border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors hover:border-slate-300 hover:bg-slate-50/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
                  >
                    <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                      {k.slug}
                    </span>
                    <span className="mt-2 font-serif text-xl font-medium text-slate-900">
                      {label}
                    </span>
                    {k.supportsChapters ? (
                      <span className="mt-3 text-xs text-slate-500">{t('sectionChapters')}</span>
                    ) : (
                      <span className="mt-3 text-xs text-slate-500">{t('sectionReading')}</span>
                    )}
                    <span className="mt-4 text-xs font-medium text-slate-500 transition-colors group-hover:text-slate-800">
                      {t('sectionCta')} →
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </main>
    </div>
  );
}
