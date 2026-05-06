import { NextResponse } from 'next/server';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/lib/db/client';
import { postKinds } from '@/lib/db/schema';

/** Public: active kinds for menus / filters */
export async function GET() {
  try {
    const rows = await db
      .select({
        slug: postKinds.slug,
        labelVi: postKinds.labelVi,
        labelEn: postKinds.labelEn,
        supportsChapters: postKinds.supportsChapters,
        supportsDifficulty: postKinds.supportsDifficulty,
        sortOrder: postKinds.sortOrder,
      })
      .from(postKinds)
      .where(eq(postKinds.isActive, true))
      .orderBy(asc(postKinds.sortOrder), asc(postKinds.slug));

    return NextResponse.json({ data: rows });
  } catch {
    return NextResponse.json({ error: 'Failed to list kinds' }, { status: 500 });
  }
}
