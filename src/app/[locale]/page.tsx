import { getTranslations } from 'next-intl/server';
import { Header } from '@/components/layout/header';
import { PostCard } from '@/components/posts/post-card';

async function getLatestPosts(language: string) {
  const baseUrl = process.env.APP_URL || 'http://localhost:3000';
  const res = await fetch(`${baseUrl}/api/posts?language=${language}&limit=6`, {
    cache: 'no-store',
  });
  if (!res.ok) return { data: [] };
  return res.json();
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const t = await getTranslations('home');
  const { locale } = await params;
  const { data: posts } = await getLatestPosts(locale);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto max-w-6xl px-4 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="inline-block mb-6">
            <h1 className="text-5xl font-bold text-terminal-green mb-4 font-mono">
              {'>'} block-khoahoc
            </h1>
            <div className="flex items-center justify-center gap-2 text-terminal-cyan font-mono">
              <span className="animate-pulse">_</span>
              <span>Initializing...</span>
            </div>
          </div>
          <p className="text-foreground/70 text-xl max-w-2xl mx-auto">
            {t('description')}
          </p>
        </div>

        {/* Latest Posts */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-terminal-green mb-6 font-mono">
            {'>'} Latest Posts
          </h2>
          {posts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post: any) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 terminal-border rounded-lg">
              <p className="text-foreground/60 font-mono">
                {'>'} No posts found. Run: npm run db:seed
              </p>
            </div>
          )}
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12">
          <a
            href={`/${locale}/science`}
            className="terminal-border rounded-lg p-6 bg-terminal-gray/30 hover:bg-terminal-gray/50 transition-all group"
          >
            <h3 className="text-xl font-bold text-terminal-green mb-2 font-mono group-hover:text-terminal-cyan">
              {'>'} /science
            </h3>
            <p className="text-foreground/70">
              Giải thích các vấn đề khoa học bằng ngôn ngữ IT
            </p>
          </a>
          <a
            href={`/${locale}/fiction`}
            className="terminal-border rounded-lg p-6 bg-terminal-gray/30 hover:bg-terminal-gray/50 transition-all group"
          >
            <h3 className="text-xl font-bold text-terminal-cyan mb-2 font-mono group-hover:text-terminal-purple">
              {'>'} /fiction
            </h3>
            <p className="text-foreground/70">
              Truyện viễn tưởng về công nghệ và tương lai
            </p>
          </a>
        </div>
      </main>
    </div>
  );
}
