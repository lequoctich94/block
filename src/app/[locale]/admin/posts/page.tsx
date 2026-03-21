import { redirect } from 'next/navigation';
import { db } from '@/lib/db/client';
import { getAdminSession } from '@/lib/auth/session';
import { posts, postTranslations, users } from '@/lib/db/schema';
import { and, desc, eq } from 'drizzle-orm';
import { AdminPostDeleteButton } from '@/components/admin/admin-post-delete-button';

type Locale = 'vi' | 'en';

export default async function AdminPostsListPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const language = locale as Locale;
  const session = await getAdminSession();

  if (!session) {
    redirect(`/${locale}/admin/login`);
  }

  const rows = await db
    .select({
      id: posts.id,
      slug: posts.slug,
      type: posts.type,
      status: posts.status,
      publishedAt: posts.publishedAt,
      title: postTranslations.title,
      excerpt: postTranslations.excerpt,
      readingTime: postTranslations.readingTime,
      difficultyLevel: postTranslations.difficultyLevel,
      authorUsername: users.username,
    })
    .from(posts)
    .innerJoin(postTranslations, and(eq(posts.id, postTranslations.postId), eq(postTranslations.language, language)))
    .innerJoin(users, eq(posts.authorId, users.id))
    .orderBy(desc(posts.createdAt))
    .limit(200);

  return (
    <div className="space-y-6">
      <div className="terminal-border rounded-lg p-6 bg-terminal-gray/30">
        <h1 className="text-2xl font-bold text-terminal-green mb-2 font-mono">
          {'>'} /admin/posts
        </h1>
        <p className="text-foreground/70 text-sm mb-4">
          Manage your science posts and fiction stories.
        </p>
        <div className="flex flex-wrap gap-4">
          <a
            href={`/${locale}/admin/posts/new?type=science`}
            className="px-4 py-2 rounded-lg bg-terminal-green text-background font-mono text-sm font-bold hover:bg-terminal-cyan transition-colors"
          >
            + New Science
          </a>
          <a
            href={`/${locale}/admin/posts/new?type=fiction`}
            className="px-4 py-2 rounded-lg bg-terminal-cyan/20 border border-terminal-border text-foreground font-mono text-sm font-bold hover:bg-terminal-cyan/30 transition-colors"
          >
            + New Fiction
          </a>
        </div>
      </div>

      <div className="space-y-4">
        {rows.length === 0 ? (
          <div className="text-foreground/60 text-xs font-mono">
            No posts yet.
          </div>
        ) : (
          rows.map((row) => (
            <div
              key={row.id}
              className="terminal-border rounded-lg p-4 bg-terminal-gray/20"
            >
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <div className="flex flex-wrap gap-2 items-center mb-2">
                    <span className="text-terminal-green font-mono text-xs">
                      {'>'} {row.type}
                    </span>
                    <span className="text-foreground/60 font-mono text-xs">
                      status: {row.status}
                    </span>
                    {row.difficultyLevel && (
                      <span className="text-terminal-cyan font-mono text-xs">
                        [{row.difficultyLevel}]
                      </span>
                    )}
                  </div>
                  <div className="text-lg font-bold text-foreground mb-1">
                    {row.title}
                  </div>
                  {row.excerpt && (
                    <div className="text-foreground/70 text-sm line-clamp-2 mb-3">
                      {row.excerpt}
                    </div>
                  )}
                  <div className="text-foreground/60 text-xs font-mono">
                    slug: {row.slug} | author: {row.authorUsername}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <a
                    href={`/${locale}/admin/posts/${row.id}/edit`}
                    className="px-3 py-2 rounded-lg bg-terminal-gray/30 border border-terminal-border text-foreground font-mono text-sm hover:bg-terminal-gray/50 transition-colors"
                  >
                    Edit
                  </a>
                  <AdminPostDeleteButton
                    locale={language}
                    postId={row.id}
                    postSlug={row.slug}
                    postType={row.type}
                  />
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

