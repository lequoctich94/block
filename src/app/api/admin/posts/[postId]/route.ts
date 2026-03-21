import { NextRequest, NextResponse } from 'next/server';
import { and, asc, eq, inArray } from 'drizzle-orm';
import { db } from '@/lib/db/client';
import { getAdminSession } from '@/lib/auth/session';
import {
  posts,
  postTranslations,
  postCategories,
  postTags,
  fictionChapters,
  fictionChapterTranslations,
  postSlugRedirects,
} from '@/lib/db/schema';

type PostType = 'science' | 'fiction';
type PostStatus = 'draft' | 'published' | 'archived';
type Language = 'vi' | 'en';
type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

type AdminTranslationInput = {
  title: string;
  excerpt: string;
  content: string;
  metaTitle: string;
  metaDescription: string;
  readingTime: number;
  difficultyLevel?: DifficultyLevel;
};

type ChapterInput = {
  chapterNumber: number;
  slug: string;
  translations: {
    vi: { title: string; content: string };
    en: { title: string; content: string };
  };
};

type CreateOrUpdatePayload = {
  postType: PostType;
  status: PostStatus;
  slug: string;
  featuredImageUrl: string | null;
  publishedAt: string | null;
  categories: string[];
  tagIds: string[];
  translations: {
    vi: AdminTranslationInput;
    en: AdminTranslationInput;
  };
  chapters: ChapterInput[];
  languageForRedirect: Language;
};

function parsePostType(value: unknown): PostType | null {
  if (value === 'science' || value === 'fiction') return value;
  return null;
}

function parsePostStatus(value: unknown): PostStatus | null {
  if (value === 'draft' || value === 'published' || value === 'archived') {
    return value;
  }
  return null;
}

function parseLanguage(value: unknown): Language | null {
  if (value === 'vi' || value === 'en') return value;
  return null;
}

function assertString(value: unknown, field: string): string {
  if (typeof value !== 'string') throw new Error(`${field} must be a string`);
  return value.trim();
}

function assertNonEmptyString(value: unknown, field: string): string {
  const s = assertString(value, field);
  if (s.length === 0) throw new Error(`${field} is required`);
  return s;
}

function assertNumber(value: unknown, field: string): number {
  if (typeof value !== 'number') throw new Error(`${field} must be a number`);
  if (!Number.isFinite(value)) throw new Error(`${field} is invalid`);
  return Math.floor(value);
}

function parseMaybeDate(value: string | null): Date | null {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d;
}

function assertDifficultyLevel(value: unknown): DifficultyLevel | undefined {
  if (
    value === 'beginner' ||
    value === 'intermediate' ||
    value === 'advanced'
  ) {
    return value;
  }
  return undefined;
}

function mapTranslationToRow(
  translation: AdminTranslationInput,
  language: Language,
  postType: PostType,
) {
  return {
    language,
    title: translation.title,
    excerpt: translation.excerpt || null,
    content: translation.content,
    metaTitle: translation.metaTitle || null,
    metaDescription: translation.metaDescription || null,
    readingTime: translation.readingTime ?? null,
    difficultyLevel:
      postType === 'science' ? translation.difficultyLevel ?? null : null,
  };
}

function validatePayload(input: unknown): CreateOrUpdatePayload {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Invalid request body');
  }

  const obj = input as Record<string, unknown>;

  const postType = parsePostType(obj.postType);
  if (!postType) throw new Error('postType is invalid');

  const status = parsePostStatus(obj.status);
  if (!status) throw new Error('status is invalid');

  const languageForRedirect = parseLanguage(obj.languageForRedirect);
  if (!languageForRedirect) throw new Error('languageForRedirect is invalid');

  const slug = assertNonEmptyString(obj.slug, 'slug');

  const categories = Array.isArray(obj.categories)
    ? (obj.categories.filter((x) => typeof x === 'string') as string[])
    : [];
  const tagIds = Array.isArray(obj.tagIds)
    ? (obj.tagIds.filter((x) => typeof x === 'string') as string[])
    : [];

  const featuredImageUrl =
    typeof obj.featuredImageUrl === 'string'
      ? obj.featuredImageUrl.trim()
      : null;

  const publishedAt = typeof obj.publishedAt === 'string' ? obj.publishedAt : null;

  const translationsUnknown = obj.translations;
  if (!translationsUnknown || typeof translationsUnknown !== 'object') {
    throw new Error('translations is required');
  }
  const translationsObj = translationsUnknown as Record<string, unknown>;

  const viUnknown = translationsObj.vi;
  const enUnknown = translationsObj.en;
  if (!viUnknown || !enUnknown) throw new Error('translations.vi/en required');

  const parseTranslation = (value: unknown, lang: Language): AdminTranslationInput => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      throw new Error(`translations.${lang} is invalid`);
    }
    const t = value as Record<string, unknown>;

    return {
      title: assertNonEmptyString(t.title, `translations.${lang}.title`),
      excerpt: typeof t.excerpt === 'string' ? t.excerpt.trim() : '',
      content: assertNonEmptyString(t.content, `translations.${lang}.content`),
      metaTitle: typeof t.metaTitle === 'string' ? t.metaTitle.trim() : '',
      metaDescription:
        typeof t.metaDescription === 'string' ? t.metaDescription.trim() : '',
      readingTime:
        typeof t.readingTime === 'number'
          ? assertNumber(t.readingTime, `translations.${lang}.readingTime`)
          : 0,
      difficultyLevel: postType === 'science' ? assertDifficultyLevel(t.difficultyLevel) : undefined,
    };
  };

  const vi = parseTranslation(viUnknown, 'vi');
  const en = parseTranslation(enUnknown, 'en');

  const chaptersUnknown = obj.chapters;
  const chapters: ChapterInput[] = [];
  if (postType === 'fiction') {
    if (!Array.isArray(chaptersUnknown)) {
      throw new Error('chapters is required for fiction');
    }

    for (const [idx, ch] of chaptersUnknown.entries()) {
      if (!ch || typeof ch !== 'object' || Array.isArray(ch)) {
        throw new Error(`chapters[${idx}] invalid`);
      }
      const chObj = ch as Record<string, unknown>;
      const chapterNumberRaw = chObj.chapterNumber;
      const chapterNumber =
        typeof chapterNumberRaw === 'number'
          ? Math.floor(chapterNumberRaw)
          : 0;
      if (!Number.isFinite(chapterNumber) || chapterNumber <= 0) {
        throw new Error(`chapters[${idx}].chapterNumber is invalid`);
      }
      const chapterSlug = assertNonEmptyString(chObj.slug, `chapters[${idx}].slug`);

      const translationsChUnknown = chObj.translations;
      if (!translationsChUnknown || typeof translationsChUnknown !== 'object') {
        throw new Error(`chapters[${idx}].translations invalid`);
      }
      const translationsCh = translationsChUnknown as Record<string, unknown>;
      const viCh = translationsCh.vi;
      const enCh = translationsCh.en;
      if (!viCh || !enCh) throw new Error(`chapters[${idx}] translations vi/en required`);

      const parseChapterTranslation = (
        t: unknown,
        lang: Language,
      ): { title: string; content: string } => {
        if (!t || typeof t !== 'object' || Array.isArray(t)) {
          throw new Error(`chapters[${idx}].translations.${lang} invalid`);
        }
        const x = t as Record<string, unknown>;
        return {
          title: assertNonEmptyString(x.title, `chapters[${idx}].translations.${lang}.title`),
          content: assertNonEmptyString(
            x.content,
            `chapters[${idx}].translations.${lang}.content`,
          ),
        };
      };

      chapters.push({
        chapterNumber,
        slug: chapterSlug,
        translations: {
          vi: parseChapterTranslation(viCh, 'vi'),
          en: parseChapterTranslation(enCh, 'en'),
        },
      });
    }
  }

  return {
    postType,
    status,
    slug,
    featuredImageUrl: featuredImageUrl && featuredImageUrl.length > 0 ? featuredImageUrl : null,
    publishedAt,
    categories,
    tagIds,
    translations: { vi, en },
    chapters,
    languageForRedirect,
  };
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ postId: string }> },
) {
  try {
    const session = await getAdminSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { postId } = await params;
    const input = (await request.json()) as unknown;
    const payload = validatePayload(input);

    const [existing] = await db
      .select({ id: posts.id, slug: posts.slug, type: posts.type })
      .from(posts)
      .where(eq(posts.id, postId))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    if (payload.postType !== existing.type) {
      return NextResponse.json(
        { error: 'Cannot change post type' },
        { status: 400 },
      );
    }

    const oldSlug = existing.slug;
    const newSlug = payload.slug;

    const publishedAt = parseMaybeDate(payload.publishedAt);
    const now = new Date();

    await db.transaction(async (tx) => {
      await tx
        .update(posts)
        .set({
          slug: newSlug,
          status: payload.status,
          featuredImageUrl: payload.featuredImageUrl,
          publishedAt: payload.status === 'published' ? publishedAt : null,
          updatedAt: now,
        })
        .where(eq(posts.id, postId));

      await tx
        .delete(postTranslations)
        .where(eq(postTranslations.postId, postId));

      await tx.insert(postTranslations).values(
        [
          mapTranslationToRow(payload.translations.vi, 'vi', payload.postType),
          mapTranslationToRow(payload.translations.en, 'en', payload.postType),
        ].map((row) => ({ ...row, postId })),
      );

      await tx.delete(postCategories).where(eq(postCategories.postId, postId));
      if (payload.categories.length > 0) {
        await tx.insert(postCategories).values(
          payload.categories.map((categoryId) => ({
            postId,
            categoryId,
          })),
        );
      }

      await tx.delete(postTags).where(eq(postTags.postId, postId));
      if (payload.tagIds.length > 0) {
        await tx.insert(postTags).values(
          payload.tagIds.map((tagId) => ({
            postId,
            tagId,
          })),
        );
      }

      if (payload.postType === 'fiction') {
        await tx.delete(fictionChapters).where(eq(fictionChapters.postId, postId));

        for (const ch of payload.chapters) {
          const insertedChapter = await tx
            .insert(fictionChapters)
            .values({
              postId,
              chapterNumber: ch.chapterNumber,
              slug: ch.slug,
            })
            .returning({ id: fictionChapters.id });

          const chapterId = insertedChapter[0]?.id;
          if (!chapterId) throw new Error('Failed to insert fiction chapter');

          await tx.insert(fictionChapterTranslations).values([
            {
              chapterId,
              language: 'vi',
              title: ch.translations.vi.title,
              content: ch.translations.vi.content,
            },
            {
              chapterId,
              language: 'en',
              title: ch.translations.en.title,
              content: ch.translations.en.content,
            },
          ]);
        }
      }

      // SEO slug redirect mapping
      if (oldSlug !== newSlug) {
        const [existingRedirect] = await tx
          .select({ id: postSlugRedirects.id })
          .from(postSlugRedirects)
          .where(
            and(
              eq(postSlugRedirects.postType, existing.type),
              eq(postSlugRedirects.fromSlug, oldSlug),
            ),
          )
          .limit(1);

        if (existingRedirect) {
          await tx
            .update(postSlugRedirects)
            .set({
              toSlug: newSlug,
              postId,
            })
            .where(eq(postSlugRedirects.id, existingRedirect.id));
        } else {
          await tx.insert(postSlugRedirects).values({
            postId,
            postType: existing.type,
            fromSlug: oldSlug,
            toSlug: newSlug,
          });
        }
      }
    });

    return NextResponse.json({
      success: true,
      redirectUrl: `/${payload.languageForRedirect}/${payload.postType}/${newSlug}`,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to update post';
    const status = message.includes('Unauthorized') ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ postId: string }> },
) {
  try {
    const session = await getAdminSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { postId } = await params;

    const [post] = await db
      .select({
        id: posts.id,
        slug: posts.slug,
        type: posts.type,
        status: posts.status,
        featuredImageUrl: posts.featuredImageUrl,
        publishedAt: posts.publishedAt,
      })
      .from(posts)
      .where(eq(posts.id, postId))
      .limit(1);

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    const [vi, en] = await Promise.all([
      db
        .select({
          title: postTranslations.title,
          excerpt: postTranslations.excerpt,
          content: postTranslations.content,
          metaTitle: postTranslations.metaTitle,
          metaDescription: postTranslations.metaDescription,
          readingTime: postTranslations.readingTime,
          difficultyLevel: postTranslations.difficultyLevel,
        })
        .from(postTranslations)
        .where(
          and(
            eq(postTranslations.postId, postId),
            eq(postTranslations.language, 'vi'),
          ),
        )
        .limit(1),
      db
        .select({
          title: postTranslations.title,
          excerpt: postTranslations.excerpt,
          content: postTranslations.content,
          metaTitle: postTranslations.metaTitle,
          metaDescription: postTranslations.metaDescription,
          readingTime: postTranslations.readingTime,
          difficultyLevel: postTranslations.difficultyLevel,
        })
        .from(postTranslations)
        .where(
          and(
            eq(postTranslations.postId, postId),
            eq(postTranslations.language, 'en'),
          ),
        )
        .limit(1),
    ]);

    const categoryRows = await db
      .select({ categoryId: postCategories.categoryId })
      .from(postCategories)
      .where(eq(postCategories.postId, postId));

    const tagRows = await db
      .select({ tagId: postTags.tagId })
      .from(postTags)
      .where(eq(postTags.postId, postId));

    let chapters: unknown[] = [];
    if (post.type === 'fiction') {
      const chaptersBase = await db
        .select({
          id: fictionChapters.id,
          chapterNumber: fictionChapters.chapterNumber,
          slug: fictionChapters.slug,
        })
        .from(fictionChapters)
        .where(eq(fictionChapters.postId, postId))
        .orderBy(asc(fictionChapters.chapterNumber));

      const chapterIds = chaptersBase.map((c) => c.id);
      const [viCh, enCh] = await Promise.all([
        chapterIds.length > 0
          ? db
              .select({
                chapterId: fictionChapterTranslations.chapterId,
                title: fictionChapterTranslations.title,
                content: fictionChapterTranslations.content,
              })
              .from(fictionChapterTranslations)
              .where(
                and(
                  inArray(fictionChapterTranslations.chapterId, chapterIds),
                  eq(fictionChapterTranslations.language, 'vi'),
                ),
              )
          : Promise.resolve([]),
        chapterIds.length > 0
          ? db
              .select({
                chapterId: fictionChapterTranslations.chapterId,
                title: fictionChapterTranslations.title,
                content: fictionChapterTranslations.content,
              })
              .from(fictionChapterTranslations)
              .where(
                and(
                  inArray(fictionChapterTranslations.chapterId, chapterIds),
                  eq(fictionChapterTranslations.language, 'en'),
                ),
              )
          : Promise.resolve([]),
      ]);

      const viMap = new Map(
        viCh.map((t) => [t.chapterId, { title: t.title, content: t.content }] as const),
      );
      const enMap = new Map(
        enCh.map((t) => [t.chapterId, { title: t.title, content: t.content }] as const),
      );

      chapters = chaptersBase.map((ch) => ({
        id: ch.id,
        chapterNumber: ch.chapterNumber,
        slug: ch.slug,
        translations: {
          vi: {
            title: viMap.get(ch.id)?.title ?? '',
            content: viMap.get(ch.id)?.content ?? '',
          },
          en: {
            title: enMap.get(ch.id)?.title ?? '',
            content: enMap.get(ch.id)?.content ?? '',
          },
        },
      }));
    }

    return NextResponse.json({
      post,
      translations: { vi: vi[0], en: en[0] },
      categories: categoryRows.map((r) => r.categoryId),
      tagIds: tagRows.map((r) => r.tagId),
      chapters,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to fetch post';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ postId: string }> },
) {
  try {
    const session = await getAdminSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { postId } = await params;

    await db.delete(posts).where(eq(posts.id, postId));

    return NextResponse.json({ success: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to delete post';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

