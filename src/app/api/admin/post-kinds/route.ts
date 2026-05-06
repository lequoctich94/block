import { NextRequest, NextResponse } from 'next/server';
import { asc, eq, sql } from 'drizzle-orm';
import { db } from '@/lib/db/client';
import { getAdminSession } from '@/lib/auth/session';
import { postKinds } from '@/lib/db/schema';
import { assertValidKindSlugSyntax } from '@/lib/post-kind-rules';

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const rows = await db
      .select()
      .from(postKinds)
      .orderBy(asc(postKinds.sortOrder), asc(postKinds.slug));

    return NextResponse.json({ data: rows });
  } catch {
    return NextResponse.json({ error: 'Failed to list kinds' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = (await request.json()) as Record<string, unknown>;
    let slug: string;
    try {
      slug = assertValidKindSlugSyntax(String(body.slug ?? ''));
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Invalid slug';
      return NextResponse.json({ error: msg }, { status: 400 });
    }

    const labelVi = typeof body.labelVi === 'string' ? body.labelVi.trim() : '';
    const labelEn = typeof body.labelEn === 'string' ? body.labelEn.trim() : '';
    if (!labelVi || !labelEn) {
      return NextResponse.json(
        { error: 'labelVi and labelEn are required' },
        { status: 400 },
      );
    }

    const supportsChapters = Boolean(body.supportsChapters);
    const supportsDifficulty = Boolean(body.supportsDifficulty);
    const sortOrder =
      typeof body.sortOrder === 'number' && Number.isFinite(body.sortOrder)
        ? Math.floor(body.sortOrder)
        : 0;
    const isActive = body.isActive !== false;

    const now = new Date();
    await db.insert(postKinds).values({
      slug,
      labelVi,
      labelEn,
      supportsChapters,
      supportsDifficulty,
      sortOrder,
      isActive,
      updatedAt: now,
    });

    return NextResponse.json({ success: true, slug });
  } catch (e) {
    const msg =
      e instanceof Error ? e.message : 'Failed to create kind';
    const status =
      msg.includes('unique') || msg.includes('duplicate') ? 409 : 400;
    return NextResponse.json({ error: msg }, { status });
  }
}
