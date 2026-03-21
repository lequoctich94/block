import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { categories, categoryTranslations } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const language = searchParams.get('language') || 'vi';
    const type = searchParams.get('type'); // 'science' | 'fiction'

    let query = db
      .select({
        id: categories.id,
        slug: categories.slug,
        type: categories.type,
        name: categoryTranslations.name,
        description: categoryTranslations.description,
      })
      .from(categories)
      .innerJoin(categoryTranslations, eq(categories.id, categoryTranslations.categoryId))
      .where(
        and(
          eq(categoryTranslations.language, language as 'vi' | 'en'),
          type ? eq(categories.type, type as 'science' | 'fiction') : undefined
        )
      );

    const results = await query;

    return NextResponse.json({ data: results });
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 });
  }
}
