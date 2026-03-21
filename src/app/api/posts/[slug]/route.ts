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
import { eq, and } from 'drizzle-orm';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const searchParams = request.nextUrl.searchParams;
    const language = searchParams.get('language') || 'vi';

    // Get post with translation
    const [post] = await db
      .select({
        id: posts.id,
        slug: posts.slug,
        type: posts.type,
        status: posts.status,
        featuredImageUrl: posts.featuredImageUrl,
        publishedAt: posts.publishedAt,
        createdAt: posts.createdAt,
        translation: {
          title: postTranslations.title,
          excerpt: postTranslations.excerpt,
          content: postTranslations.content,
          metaTitle: postTranslations.metaTitle,
          metaDescription: postTranslations.metaDescription,
          readingTime: postTranslations.readingTime,
          difficultyLevel: postTranslations.difficultyLevel,
        },
        author: {
          id: users.id,
          username: users.username,
          avatarUrl: users.avatarUrl,
          bio: users.bio,
        },
      })
      .from(posts)
      .innerJoin(postTranslations, eq(posts.id, postTranslations.postId))
      .innerJoin(users, eq(posts.authorId, users.id))
      .where(and(eq(posts.slug, slug), eq(postTranslations.language, language as 'vi' | 'en')));

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    // Get categories
    const postCategoriesData = await db
      .select({
        id: categories.id,
        slug: categories.slug,
        name: categoryTranslations.name,
        description: categoryTranslations.description,
      })
      .from(postCategories)
      .innerJoin(categories, eq(postCategories.categoryId, categories.id))
      .innerJoin(categoryTranslations, eq(categories.id, categoryTranslations.categoryId))
      .where(and(eq(postCategories.postId, post.id), eq(categoryTranslations.language, language as 'vi' | 'en')));

    // Get tags
    const postTagsData = await db
      .select({
        id: tags.id,
        slug: tags.slug,
        name: tagTranslations.name,
      })
      .from(postTags)
      .innerJoin(tags, eq(postTags.tagId, tags.id))
      .innerJoin(tagTranslations, eq(tags.id, tagTranslations.tagId))
      .where(and(eq(postTags.postId, post.id), eq(tagTranslations.language, language as 'vi' | 'en')));

    return NextResponse.json({
      ...post,
      categories: postCategoriesData,
      tags: postTagsData,
    });
  } catch (error) {
    console.error('Error fetching post:', error);
    return NextResponse.json({ error: 'Failed to fetch post' }, { status: 500 });
  }
}
