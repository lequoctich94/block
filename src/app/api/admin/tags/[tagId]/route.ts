import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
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

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ tagId: string }> },
) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { tagId } = await params;
    const [tag] = await db.select().from(tags).where(eq(tags.id, tagId)).limit(1);

    if (!tag) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const trans = await db
      .select()
      .from(tagTranslations)
      .where(eq(tagTranslations.tagId, tagId));

    const translations: Record<string, { name: string }> = {};
    for (const t of trans) {
      translations[t.language] = { name: t.name };
    }

    return NextResponse.json({ tag, translations });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Failed to fetch tag';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ tagId: string }> },
) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { tagId } = await params;
    const [existing] = await db.select({ id: tags.id }).from(tags).where(eq(tags.id, tagId)).limit(1);

    if (!existing) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const body = (await request.json()) as unknown;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ error: 'Invalid body' }, { status: 400 });
    }
    const o = body as Record<string, unknown>;
    const slug = assertNonEmptyString(o.slug, 'slug');
    const translations = parseTranslations(o.translations);

    await db.update(tags).set({ slug }).where(eq(tags.id, tagId));

    await db.delete(tagTranslations).where(eq(tagTranslations.tagId, tagId));

    await db.insert(tagTranslations).values([
      { tagId, language: 'vi', name: translations.vi.name },
      { tagId, language: 'en', name: translations.en.name },
    ]);

    return NextResponse.json({ success: true });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Failed to update tag';
    const status = msg.includes('unique') || msg.includes('duplicate') ? 409 : 400;
    return NextResponse.json({ error: msg }, { status });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ tagId: string }> },
) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { tagId } = await params;
    await db.delete(tags).where(eq(tags.id, tagId));

    return NextResponse.json({ success: true });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Failed to delete tag';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
