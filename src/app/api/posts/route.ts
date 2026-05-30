import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { posts, postTranslations, users, categories, tags } from '@/lib/db/schema';
import { eq, and, desc, sql, ne } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const type = searchParams.get('type'); // 'science' | 'fiction'
    const language = searchParams.get('language') || 'vi';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const offset = (page - 1) * limit;
    const excludePostId = searchParams.get('excludePostId');

    // Build query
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
          eq(postTranslations.language, language as 'vi' | 'en'),
          type ? eq(posts.type, type) : undefined,
          excludePostId ? ne(posts.id, excludePostId) : undefined,
        )
      )
      .orderBy(desc(posts.publishedAt))
      .limit(limit)
      .offset(offset);

    const results = await query;

    // Get total count
    const countQuery = db
      .select({ count: sql<number>`count(*)` })
      .from(posts)
      .innerJoin(postTranslations, eq(posts.id, postTranslations.postId))
      .where(
        and(
          eq(posts.status, 'published'),
          eq(postTranslations.language, language as 'vi' | 'en'),
          type ? eq(posts.type, type) : undefined,
          excludePostId ? ne(posts.id, excludePostId) : undefined,
        )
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
    });
  } catch (error) {
    console.error('Error fetching posts:', error);
    return NextResponse.json({ error: 'Failed to fetch posts' }, { status: 500 });
  }
}
