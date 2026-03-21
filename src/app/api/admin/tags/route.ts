import { NextRequest, NextResponse } from 'next/server';
import { inArray } from 'drizzle-orm';
import { db } from '@/lib/db/client';
import { getAdminSession } from '@/lib/auth/session';
import { tags, tagTranslations } from '@/lib/db/schema';

function assertNonEmptyString(v: unknown, field: string): string {
  if (typeof v !== 'string' || v.trim().length === 0) {
    throw new Error(`${field} is required`);
  }
  return v.trim();
}

function parseTranslations(raw: unknown): { vi: { name: string }; en: { name: string } } {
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

    const rows = await db.select().from(tags).orderBy(tags.slug);
    const ids = rows.map((r) => r.id);
    if (ids.length === 0) {
      return NextResponse.json({ data: [] });
    }

    const trans = await db
      .select()
      .from(tagTranslations)
      .where(inArray(tagTranslations.tagId, ids));

    const byTag = new Map<string, { vi?: { name: string }; en?: { name: string } }>();
    for (const t of trans) {
      const cur = byTag.get(t.tagId) ?? {};
      if (t.language === 'vi') {
        cur.vi = { name: t.name };
      } else {
        cur.en = { name: t.name };
      }
      byTag.set(t.tagId, cur);
    }

    const data = rows.map((tag) => ({
      id: tag.id,
      slug: tag.slug,
      translations: byTag.get(tag.id) ?? {},
    }));

    return NextResponse.json({ data });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Failed to list tags';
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
    const translations = parseTranslations(o.translations);

    const [created] = await db.insert(tags).values({ slug }).returning({ id: tags.id });

    if (!created) {
      return NextResponse.json({ error: 'Failed to create tag' }, { status: 500 });
    }

    await db.insert(tagTranslations).values([
      { tagId: created.id, language: 'vi', name: translations.vi.name },
      { tagId: created.id, language: 'en', name: translations.en.name },
    ]);

    return NextResponse.json({ success: true, id: created.id });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Failed to create tag';
    const status = msg.includes('unique') || msg.includes('duplicate') ? 409 : 400;
    return NextResponse.json({ error: msg }, { status });
  }
}
