import { NextRequest, NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { db } from '@/lib/db/client';
import { postSlugRedirects } from '@/lib/db/schema/slug-redirects';

type PostType = 'science' | 'fiction';

function parseType(value: string | null): PostType | null {
  if (value === 'science') return 'science';
  if (value === 'fiction') return 'fiction';
  return null;
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const type = parseType(searchParams.get('type'));
    const slug = searchParams.get('slug');

    if (!type || !slug || slug.trim().length === 0) {
      return NextResponse.json(
        { error: 'Missing/invalid parameters' },
        { status: 400 },
      );
    }

    const rows = await db
      .select({ toSlug: postSlugRedirects.toSlug })
      .from(postSlugRedirects)
      .where(
        and(
          eq(postSlugRedirects.postType, type),
          eq(postSlugRedirects.fromSlug, slug.trim()),
        ),
      )
      .limit(1);

    return NextResponse.json({
      redirectToSlug: rows[0]?.toSlug ?? null,
    });
  } catch {
    return NextResponse.json({ error: 'Failed to lookup redirect' }, { status: 500 });
  }
}

