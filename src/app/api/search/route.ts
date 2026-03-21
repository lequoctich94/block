import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import {
  posts,
  postTranslations,
  users,
  categories,
  categoryTranslations,
  tags,
  tagTranslations,
  postCategories,
  postTags,
} from '@/lib/db/schema';
import { eq, and, or, ilike, sql, desc, inArray } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const q = searchParams.get('q') || '';
    const type = searchParams.get('type'); // 'science' | 'fiction'
    const category = searchParams.get('category');
    const tag = searchParams.get('tag');
    const language = searchParams.get('language') || 'vi';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const offset = (page - 1) * limit;

    if (!q.trim() && !type && !category && !tag) {
      return NextResponse.json({
        data: [],
        pagination: {
          page,
          limit,
          total: 0,
          totalPages: 0,
        },
      });
    }

    // Build base query
    let query = db
      .select({
        id: posts.id,
        slug: posts.slug,
        type: posts.type,
        status: posts.status,
        featuredImageUrl: posts.featuredImageUrl,
        publishedAt: posts.publishedAt,
        createdAt: posts.createdAt,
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
          eq(postTranslations.language, language as 'vi' | 'en')
        )
      );

    // Add search conditions
    const conditions = [];

    // Text search in title and excerpt
    if (q.trim()) {
      conditions.push(
        or(
          ilike(postTranslations.title, `%${q}%`),
          ilike(postTranslations.excerpt, `%${q}%`),
          sql`to_tsvector('english', ${postTranslations.title} || ' ' || ${postTranslations.excerpt}) @@ plainto_tsquery('english', ${q})`
        )
      );
    }

    // Filter by type
    if (type) {
      conditions.push(eq(posts.type, type as 'science' | 'fiction'));
    }

    // Filter by category
    if (category) {
      const categoryData = await db
        .select({ id: categories.id })
        .from(categories)
        .innerJoin(
          categoryTranslations,
          eq(categories.id, categoryTranslations.categoryId)
        )
        .where(
          and(
            eq(categories.slug, category),
            eq(categoryTranslations.language, language as 'vi' | 'en')
          )
        )
        .limit(1);

      if (categoryData.length > 0) {
        const postIdsWithCategory = await db
          .select({ postId: postCategories.postId })
          .from(postCategories)
          .where(eq(postCategories.categoryId, categoryData[0].id));

        const postIdList = postIdsWithCategory.map((p) => p.postId);
        if (postIdList.length > 0) {
          conditions.push(inArray(posts.id, postIdList));
        } else {
          // No posts with this category, return empty results
          conditions.push(sql`1 = 0`);
        }
      }
    }

    // Filter by tag
    if (tag) {
      const tagData = await db
        .select({ id: tags.id })
        .from(tags)
        .innerJoin(tagTranslations, eq(tags.id, tagTranslations.tagId))
        .where(
          and(
            eq(tags.slug, tag),
            eq(tagTranslations.language, language as 'vi' | 'en')
          )
        )
        .limit(1);

      if (tagData.length > 0) {
        const postIdsWithTag = await db
          .select({ postId: postTags.postId })
          .from(postTags)
          .where(eq(postTags.tagId, tagData[0].id));

        const postIdList = postIdsWithTag.map((p) => p.postId);
        if (postIdList.length > 0) {
          conditions.push(inArray(posts.id, postIdList));
        } else {
          // No posts with this tag, return empty results
          conditions.push(sql`1 = 0`);
        }
      }
    }

    // Apply all conditions
    if (conditions.length > 0) {
      const baseConditions = [
        eq(posts.status, 'published'),
        eq(postTranslations.language, language as 'vi' | 'en'),
      ];
      query = query.where(and(...baseConditions, ...conditions)) as any;
    }

    // Get results with pagination
    const results = await query
      .orderBy(desc(posts.publishedAt))
      .limit(limit)
      .offset(offset);

    // Get total count (reuse same conditions)
    const baseCountConditions = [
      eq(posts.status, 'published'),
      eq(postTranslations.language, language as 'vi' | 'en'),
    ];
    const countQuery = db
      .select({ count: sql<number>`count(*)` })
      .from(posts)
      .innerJoin(postTranslations, eq(posts.id, postTranslations.postId))
      .where(
        conditions.length > 0
          ? and(...baseCountConditions, ...conditions)
          : and(...baseCountConditions)
      );

    const [{ count }] = await countQuery;

    return NextResponse.json({
      data: results,
      pagination: {
        page,
        limit,
        total: Number(count),
        totalPages: Math.ceil(Number(count) / limit),
      },
      query: {
        q,
        type,
        category,
        tag,
        language,
      },
    });
  } catch (error) {
    console.error('Error searching posts:', error);
    return NextResponse.json({ error: 'Failed to search posts' }, { status: 500 });
  }
}
