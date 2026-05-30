import type { ComponentProps } from 'react';
import { and, asc, eq } from 'drizzle-orm';
import type { PostCard } from '@/components/posts/post-card';
import { db } from '@/lib/db/client';
import { posts, postKinds, postTranslations, users } from '@/lib/db/schema';

export type HomePost = ComponentProps<typeof PostCard>['post'];

export async function getSpotlightPost(language: string): Promise<HomePost | null> {
  const rows = await db
    .select({
      id: posts.id,
      slug: posts.slug,
      type: posts.type,
      featuredImageUrl: posts.featuredImageUrl,
      publishedAt: posts.publishedAt,
      title: postTranslations.title,
      excerpt: postTranslations.excerpt,
      readingTime: postTranslations.readingTime,
      difficultyLevel: postTranslations.difficultyLevel,
      author: {
        id: users.id,
        username: users.username,
        avatarUrl: users.avatarUrl,
      },
    })
    .from(posts)
    .innerJoin(postTranslations, eq(posts.id, postTranslations.postId))
    .innerJoin(users, eq(posts.authorId, users.id))
    .where(
      and(
        eq(posts.status, 'published'),
        eq(posts.isSpotlight, true),
        eq(postTranslations.language, language as 'vi' | 'en'),
      ),
    )
    .limit(1);

  return rows[0] ?? null;
}

export async function listActiveKinds() {
  return db
    .select({
      slug: postKinds.slug,
      labelVi: postKinds.labelVi,
      labelEn: postKinds.labelEn,
      supportsChapters: postKinds.supportsChapters,
    })
    .from(postKinds)
    .where(eq(postKinds.isActive, true))
    .orderBy(asc(postKinds.sortOrder), asc(postKinds.slug));
}

export async function getLatestPosts(
  language: string,
  excludePostId?: string,
): Promise<{ data: HomePost[] }> {
  const baseUrl = process.env.APP_URL || 'http://localhost:3000';
  const params = new URLSearchParams({
    language,
    limit: '6',
  });
  if (excludePostId) {
    params.set('excludePostId', excludePostId);
  }

  const res = await fetch(`${baseUrl}/api/posts?${params.toString()}`, {
    cache: 'no-store',
  });
  if (!res.ok) return { data: [] };
  return (await res.json()) as { data: HomePost[] };
}
