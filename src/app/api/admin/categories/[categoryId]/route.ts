import { NextRequest, NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { db } from '@/lib/db/client';
import { getAdminSession } from '@/lib/auth/session';
import {
  categories,
  categoryTranslations,
  postKinds,
} from '@/lib/db/schema';

async function resolveActiveKindSlug(v: unknown): Promise<string | null> {
  if (typeof v !== 'string' || v.trim().length === 0) return null;
  const slug = v.trim().toLowerCase();
  const [row] = await db
    .select({ slug: postKinds.slug })
    .from(postKinds)
    .where(and(eq(postKinds.slug, slug), eq(postKinds.isActive, true)))
    .limit(1);
  return row?.slug ?? null;
}

function assertNonEmptyString(v: unknown, field: string): string {
  if (typeof v !== 'string' || v.trim().length === 0) {
    throw new Error(`${field} is required`);
  }
  return v.trim();
}

function parseTranslations(raw: unknown) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('translations is invalid');
  }
  const o = raw as Record<string, unknown>;
  const parseLang = (lang: 'vi' | 'en', label: string) => {
    const x = o[lang];
    if (!x || typeof x !== 'object' || Array.isArray(x)) {
      throw new Error(`translations.${lang} is invalid`);
    }
    const t = x as Record<string, unknown>;
    return {
      name: assertNonEmptyString(t.name, `${label}.name`),
      description:
        typeof t.description === 'string' ? t.description.trim() : '',
    };
  };
  return {
    vi: parseLang('vi', 'translations.vi'),
    en: parseLang('en', 'translations.en'),
  };
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ categoryId: string }> },
) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { categoryId } = await params;
    const [cat] = await db
      .select()
      .from(categories)
      .where(eq(categories.id, categoryId))
      .limit(1);

    if (!cat) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const trans = await db
      .select()
      .from(categoryTranslations)
      .where(eq(categoryTranslations.categoryId, categoryId));

    const translations: Record<string, { name: string; description: string | null }> = {};
    for (const t of trans) {
      translations[t.language] = { name: t.name, description: t.description };
    }

    return NextResponse.json({
      category: cat,
      translations,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Failed to fetch category';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ categoryId: string }> },
) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { categoryId } = await params;
    const [existing] = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.id, categoryId))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const body = (await request.json()) as unknown;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ error: 'Invalid body' }, { status: 400 });
    }
    const o = body as Record<string, unknown>;
    const slug = assertNonEmptyString(o.slug, 'slug');
    const type = await resolveActiveKindSlug(o.type);
    if (!type) {
      return NextResponse.json(
        { error: 'type must be an active post kind slug' },
        { status: 400 },
      );
    }
    const translations = parseTranslations(o.translations);
    const now = new Date();

    await db
      .update(categories)
      .set({ slug, type, updatedAt: now })
      .where(eq(categories.id, categoryId));

    await db
      .delete(categoryTranslations)
      .where(eq(categoryTranslations.categoryId, categoryId));

    await db.insert(categoryTranslations).values([
      {
        categoryId,
        language: 'vi',
        name: translations.vi.name,
        description: translations.vi.description || null,
      },
      {
        categoryId,
        language: 'en',
        name: translations.en.name,
        description: translations.en.description || null,
      },
    ]);

    return NextResponse.json({ success: true });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Failed to update category';
    const status = msg.includes('unique') || msg.includes('duplicate') ? 409 : 400;
    return NextResponse.json({ error: msg }, { status });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ categoryId: string }> },
) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { categoryId } = await params;
    await db.delete(categories).where(eq(categories.id, categoryId));

    return NextResponse.json({ success: true });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Failed to delete category';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
