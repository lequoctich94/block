import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import {
  posts,
  postKinds,
  fictionChapters,
  fictionChapterTranslations,
} from '@/lib/db/schema';
import { eq, and, asc } from 'drizzle-orm';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const searchParams = request.nextUrl.searchParams;
    const language = searchParams.get('language') || 'vi';

    // Get post first
    const [post] = await db
      .select({ id: posts.id })
      .from(posts)
      .innerJoin(postKinds, eq(posts.type, postKinds.slug))
      .where(
        and(eq(posts.slug, slug), eq(postKinds.supportsChapters, true)),
      );

    if (!post) {
      return NextResponse.json({ error: 'Story not found' }, { status: 404 });
    }

    // Get all chapters
    const chapters = await db
      .select({
        id: fictionChapters.id,
        chapterNumber: fictionChapters.chapterNumber,
        slug: fictionChapters.slug,
        title: fictionChapterTranslations.title,
        createdAt: fictionChapters.createdAt,
      })
      .from(fictionChapters)
      .innerJoin(
        fictionChapterTranslations,
        eq(fictionChapters.id, fictionChapterTranslations.chapterId)
      )
      .where(
        and(
          eq(fictionChapters.postId, post.id),
          eq(fictionChapterTranslations.language, language as 'vi' | 'en')
        )
      )
      .orderBy(asc(fictionChapters.chapterNumber));

    return NextResponse.json({ data: chapters });
  } catch (error) {
    console.error('Error fetching chapters:', error);
    return NextResponse.json({ error: 'Failed to fetch chapters' }, { status: 500 });
  }
}
