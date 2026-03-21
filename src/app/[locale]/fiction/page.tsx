import { getTranslations } from 'next-intl/server';
import { Header } from '@/components/layout/header';
import { PostCard } from '@/components/posts/post-card';

async function getFictionStories(language: string) {
  const baseUrl = process.env.APP_URL || 'http://localhost:3000';
  const res = await fetch(`${baseUrl}/api/posts?type=fiction&language=${language}`, {
    cache: 'no-store',
  });
  if (!res.ok) return { data: [], pagination: null };
  return res.json();
}

export default async function FictionPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const t = await getTranslations('home');
  const { locale } = await params;
  const { data: stories } = await getFictionStories(locale);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto max-w-6xl px-4 py-12">
        {/* Hero Section */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-terminal-cyan mb-4 font-mono">
            {'>'} /fiction
          </h1>
          <p className="text-foreground/70 text-lg">
            Truyện viễn tưởng về công nghệ và tương lai
          </p>
        </div>

        {/* Stories Grid */}
        {stories.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {stories.map((story: any) => (
              <PostCard key={story.id} post={story} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-foreground/60 font-mono">
              {'>'} No stories found
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
