import type { ComponentProps } from 'react';
import { and, asc, eq, notInArray, sql } from 'drizzle-orm';
import type { PostCard } from '@/components/posts/post-card';
import { db } from '@/lib/db/client';
import { posts, postKinds, postTranslations, users } from '@/lib/db/schema';
import { HOME_FEATURED_LIMIT } from '@/lib/admin/home-featured-post';

export type HomePost = ComponentProps<typeof PostCard>['post'];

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

export async function getSpotlightPost(language: string): Promise<HomePost | null> {
  const rows = await db
    .select({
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

export async function getHomeFeaturedPosts(
  language: string,
  limit = HOME_FEATURED_LIMIT,
  excludeIds: string[] = [],
): Promise<HomePost[]> {
  return db
    .select(homePostSelect)
    .from(posts)
    .innerJoin(postTranslations, eq(posts.id, postTranslations.postId))
    .innerJoin(users, eq(posts.authorId, users.id))
    .where(
      and(publishedLanguageWhere(language, excludeIds), eq(posts.isHomeFeatured, true)),
    )
    .orderBy(
      sql`CASE WHEN ${posts.homeFeaturedOrder} IS NULL THEN 1 ELSE 0 END`,
      asc(posts.homeFeaturedOrder),
      sql`${posts.publishedAt} DESC NULLS LAST`,
    )
    .limit(limit);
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
