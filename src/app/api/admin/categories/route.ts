import { NextRequest, NextResponse } from 'next/server';
import { and, eq, inArray } from 'drizzle-orm';
import { db } from '@/lib/db/client';
import { getAdminSession } from '@/lib/auth/session';
import {
  categories,
  categoryTranslations,
  postKinds,
} from '@/lib/db/schema';

type Language = 'vi' | 'en';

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

function parseTranslations(
  raw: unknown,
): { vi: { name: string; description: string }; en: { name: string; description: string } } {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('translations is invalid');
  }
  const o = raw as Record<string, unknown>;
  const parseLang = (lang: Language, label: string) => {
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

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const rows = await db.select().from(categories).orderBy(categories.slug);
    const ids = rows.map((r) => r.id);
    if (ids.length === 0) {
      return NextResponse.json({ data: [] });
    }

    const trans = await db
      .select()
      .from(categoryTranslations)
      .where(inArray(categoryTranslations.categoryId, ids));

    const byCat = new Map<
      string,
      { vi?: { name: string; description: string | null }; en?: { name: string; description: string | null } }
    >();
    for (const t of trans) {
      const cur = byCat.get(t.categoryId) ?? {};
      if (t.language === 'vi') {
        cur.vi = { name: t.name, description: t.description };
      } else {
        cur.en = { name: t.name, description: t.description };
      }
      byCat.set(t.categoryId, cur);
    }

    const data = rows.map((c) => ({
      id: c.id,
      slug: c.slug,
      type: c.type,
      translations: byCat.get(c.id) ?? {},
    }));

    return NextResponse.json({ data });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Failed to list categories';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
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
    const [created] = await db
      .insert(categories)
      .values({ slug, type, updatedAt: now })
      .returning({ id: categories.id });

    if (!created) {
      return NextResponse.json({ error: 'Failed to create category' }, { status: 500 });
    }

    await db.insert(categoryTranslations).values([
      {
        categoryId: created.id,
        language: 'vi',
        name: translations.vi.name,
        description: translations.vi.description || null,
      },
      {
        categoryId: created.id,
        language: 'en',
        name: translations.en.name,
        description: translations.en.description || null,
      },
    ]);

    return NextResponse.json({ success: true, id: created.id });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Failed to create category';
    const status = msg.includes('unique') || msg.includes('duplicate') ? 409 : 400;
    return NextResponse.json({ error: msg }, { status });
  }
}
