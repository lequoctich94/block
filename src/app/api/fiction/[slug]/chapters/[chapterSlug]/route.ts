import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import {
  posts,
  postKinds,
  fictionChapters,
  fictionChapterTranslations,
} from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string; chapterSlug: string }> }
) {
  try {
    const { slug, chapterSlug } = await params;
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

    // Get chapter
    const [chapter] = await db
      .select({
        id: fictionChapters.id,
        chapterNumber: fictionChapters.chapterNumber,
        slug: fictionChapters.slug,
        title: fictionChapterTranslations.title,
        content: fictionChapterTranslations.content,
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
          eq(fictionChapters.slug, chapterSlug),
          eq(fictionChapterTranslations.language, language as 'vi' | 'en')
        )
      );

    if (!chapter) {
      return NextResponse.json({ error: 'Chapter not found' }, { status: 404 });
    }

    return NextResponse.json({ data: chapter });
  } catch (error) {
    console.error('Error fetching chapter:', error);
    return NextResponse.json({ error: 'Failed to fetch chapter' }, { status: 500 });
  }
}
