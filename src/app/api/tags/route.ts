import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { tags, tagTranslations } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const language = searchParams.get('language') || 'vi';

    const results = await db
      .select({
        id: tags.id,
        slug: tags.slug,
        name: tagTranslations.name,
      })
      .from(tags)
      .innerJoin(tagTranslations, eq(tags.id, tagTranslations.tagId))
      .where(eq(tagTranslations.language, language as 'vi' | 'en'));

    return NextResponse.json({ data: results });
  } catch (error) {
    console.error('Error fetching tags:', error);
    return NextResponse.json({ error: 'Failed to fetch tags' }, { status: 500 });
  }
}
