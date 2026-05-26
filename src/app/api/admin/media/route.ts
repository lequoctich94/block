import { NextRequest, NextResponse } from 'next/server';
import { desc, eq, sql } from 'drizzle-orm';
import { getAdminSession } from '@/lib/auth/session';
import { db } from '@/lib/db/client';
import { mediaAssets } from '@/lib/db/schema';

const DEFAULT_LIMIT = 48;
const MAX_LIMIT = 100;

export async function GET(request: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const sp = request.nextUrl.searchParams;
    const limitRaw = Number.parseInt(sp.get('limit') ?? '', 10);
    const offsetRaw = Number.parseInt(sp.get('offset') ?? '', 10);
    const limit = Number.isFinite(limitRaw)
      ? Math.min(Math.max(limitRaw, 1), MAX_LIMIT)
      : DEFAULT_LIMIT;
    const offset = Number.isFinite(offsetRaw) && offsetRaw >= 0 ? offsetRaw : 0;

    const whereActive = eq(mediaAssets.isDeleted, false);

    const rows = await db
      .select({
        id: mediaAssets.id,
        url: mediaAssets.url,
        alt: mediaAssets.alt,
        mimeType: mediaAssets.mimeType,
        size: mediaAssets.size,
        width: mediaAssets.width,
        height: mediaAssets.height,
        createdAt: mediaAssets.createdAt,
      })
      .from(mediaAssets)
      .where(whereActive)
      .orderBy(desc(mediaAssets.createdAt))
      .offset(offset)
      .limit(limit + 1);

    const hasMore = rows.length > limit;
    const page = hasMore ? rows.slice(0, limit) : rows;

    const [{ total: totalRaw }] = await db
      .select({ total: sql<number>`count(*)::int` })
      .from(mediaAssets)
      .where(whereActive);

    const total = Number(totalRaw) || 0;

    return NextResponse.json({
      data: page,
      nextOffset: hasMore ? offset + page.length : null,
      hasMore,
      total,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to list media';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
