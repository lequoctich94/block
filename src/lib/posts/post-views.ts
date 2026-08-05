import { and, desc, eq, notInArray, sql } from 'drizzle-orm';
import { db } from '@/lib/db/client';
import { posts, postTranslations, users } from '@/lib/db/schema';
import type { HomePost } from '@/lib/posts/home-posts';

const homePostSelect = {
  id: posts.id,
  slug: posts.slug,
  type: posts.type,
  featuredImageUrl: posts.featuredImageUrl,
  publishedAt: posts.publishedAt,
  viewCount: posts.viewCount,
  title: postTranslations.title,
  excerpt: postTranslations.excerpt,
  readingTime: postTranslations.readingTime,
  author: {
    id: users.id,
    username: users.username,
    avatarUrl: users.avatarUrl,
  },
};

function publishedLanguageWhere(language: string, excludeIds: string[] = []) {
  const conditions = [
    eq(posts.status, 'published'),
    eq(postTranslations.language, language as 'vi' | 'en'),
  ];
  if (excludeIds.length > 0) {
    conditions.push(notInArray(posts.id, excludeIds));
  }
  return and(...conditions);
}

export async function incrementPostViewCountBySlug(slug: string): Promise<boolean> {
  const [row] = await db
    .update(posts)
    .set({
      viewCount: sql`${posts.viewCount} + 1`,
      updatedAt: new Date(),
    })
    .where(and(eq(posts.slug, slug), eq(posts.status, 'published')))
    .returning({ id: posts.id });

  return Boolean(row);
}

export async function getMostViewedHomePosts(
  language: string,
  limit = 4,
  excludeIds: string[] = [],
): Promise<HomePost[]> {
  return db
    .select(homePostSelect)
    .from(posts)
    .innerJoin(postTranslations, eq(posts.id, postTranslations.postId))
    .innerJoin(users, eq(posts.authorId, users.id))
    .where(publishedLanguageWhere(language, excludeIds))
    .orderBy(desc(posts.viewCount), desc(posts.publishedAt))
    .limit(limit);
}

export async function getLatestHomePosts(
  language: string,
  limit = 6,
  excludeIds: string[] = [],
): Promise<HomePost[]> {
  return db
    .select(homePostSelect)
    .from(posts)
    .innerJoin(postTranslations, eq(posts.id, postTranslations.postId))
    .innerJoin(users, eq(posts.authorId, users.id))
    .where(publishedLanguageWhere(language, excludeIds))
    .orderBy(desc(posts.publishedAt))
    .limit(limit);
}

export type PostViewStatRow = {
  id: string;
  slug: string;
  type: string;
  status: string;
  isSpotlight: boolean;
  isHomeFeatured: boolean;
  homeFeaturedOrder: number | null;
  viewCount: number;
  publishedAt: Date | null;
  title: string;
};

export async function listPostViewStats(language: string): Promise<PostViewStatRow[]> {
  return db
    .select({
      id: posts.id,
      slug: posts.slug,
      type: posts.type,
      status: posts.status,
      isSpotlight: posts.isSpotlight,
      isHomeFeatured: posts.isHomeFeatured,
      homeFeaturedOrder: posts.homeFeaturedOrder,
      viewCount: posts.viewCount,
      publishedAt: posts.publishedAt,
      title: postTranslations.title,
    })
    .from(posts)
    .innerJoin(
      postTranslations,
      and(
        eq(posts.id, postTranslations.postId),
        eq(postTranslations.language, language as 'vi' | 'en'),
      ),
    )
    .orderBy(desc(posts.viewCount), desc(posts.publishedAt));
}
