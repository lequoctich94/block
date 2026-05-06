import { NextRequest, NextResponse } from 'next/server';
import { eq, sql } from 'drizzle-orm';
import { db } from '@/lib/db/client';
import { getAdminSession } from '@/lib/auth/session';
import {
  categories,
  fictionChapters,
  postKinds,
  posts,
} from '@/lib/db/schema';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { slug } = await params;
    const [row] = await db
      .select()
      .from(postKinds)
      .where(eq(postKinds.slug, slug))
      .limit(1);

    if (!row) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    return NextResponse.json(row);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch kind' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { slug } = await params;
    const [existing] = await db
      .select()
      .from(postKinds)
      .where(eq(postKinds.slug, slug))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const body = (await request.json()) as Record<string, unknown>;
    const labelVi =
      typeof body.labelVi === 'string' ? body.labelVi.trim() : existing.labelVi;
    const labelEn =
      typeof body.labelEn === 'string' ? body.labelEn.trim() : existing.labelEn;
    if (!labelVi || !labelEn) {
      return NextResponse.json(
        { error: 'labelVi and labelEn are required' },
        { status: 400 },
      );
    }

    const supportsChapters =
      typeof body.supportsChapters === 'boolean'
        ? body.supportsChapters
        : existing.supportsChapters;
    const supportsDifficulty =
      typeof body.supportsDifficulty === 'boolean'
        ? body.supportsDifficulty
        : existing.supportsDifficulty;

    const sortOrder =
      typeof body.sortOrder === 'number' && Number.isFinite(body.sortOrder)
        ? Math.floor(body.sortOrder)
        : existing.sortOrder;

    let isActive = existing.isActive;
    if (typeof body.isActive === 'boolean') {
      isActive = body.isActive;
    }

    if (!supportsChapters && existing.supportsChapters) {
      const [stillHasChapters] = await db
        .select({ id: fictionChapters.id })
        .from(fictionChapters)
        .innerJoin(posts, eq(fictionChapters.postId, posts.id))
        .where(eq(posts.type, slug))
        .limit(1);

      if (stillHasChapters) {
        return NextResponse.json(
          {
            error:
              'Cannot disable chapters while posts still have chapter rows',
          },
          { status: 409 },
        );
      }
    }

    const now = new Date();
    await db
      .update(postKinds)
      .set({
        labelVi,
        labelEn,
        supportsChapters,
        supportsDifficulty,
        sortOrder,
        isActive,
        updatedAt: now,
      })
      .where(eq(postKinds.slug, slug));

    return NextResponse.json({ success: true });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Failed to update kind';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { slug } = await params;

    const [{ postCount }] = await db
      .select({ postCount: sql<number>`count(*)::int` })
      .from(posts)
      .where(eq(posts.type, slug));

    const [{ catCount }] = await db
      .select({ catCount: sql<number>`count(*)::int` })
      .from(categories)
      .where(eq(categories.type, slug));

    if ((postCount ?? 0) > 0 || (catCount ?? 0) > 0) {
      return NextResponse.json(
        {
          error:
            'Cannot delete: posts or categories still use this kind. Deactivate instead.',
        },
        { status: 409 },
      );
    }

    await db.delete(postKinds).where(eq(postKinds.slug, slug));

    return NextResponse.json({ success: true });
  } catch (e) {
    const msg =
      e instanceof Error ? e.message : 'Failed to delete kind';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
