import { NextRequest, NextResponse } from 'next/server';
import { and, eq, inArray } from 'drizzle-orm';
import { db } from '@/lib/db/client';
import { getAdminSession } from '@/lib/auth/session';
import {
  posts,
  postTranslations,
  categories,
  postCategories,
  tags,
  postTags,
  fictionChapters,
  fictionChapterTranslations,
  postSlugRedirects,
} from '@/lib/db/schema';
import { postTypeEnum, postStatusEnum } from '@/lib/db/schema/posts';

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
  if (
    value === 'draft' ||
    value === 'published' ||
    value === 'archived'
  ) {
    return value;
  }
  return null;
}

function parseLanguage(value: unknown): Language | null {
  if (value === 'vi' || value === 'en') return value;
  return null;
}

function assertString(value: unknown, field: string): string {
  if (typeof value !== 'string') {
    throw new Error(`${field} must be a string`);
  }
  return value.trim();
}

function assertNonEmptyString(value: unknown, field: string): string {
  const s = assertString(value, field);
  if (s.length === 0) throw new Error(`${field} is required`);
  return s;
}

function assertNumber(value: unknown, field: string): number {
  if (typeof value !== 'number') {
    throw new Error(`${field} must be a number`);
  }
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
        typeof t.readingTime === 'number' ? assertNumber(t.readingTime, `translations.${lang}.readingTime`) : 0,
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

export async function GET(request: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const language = parseLanguage(searchParams.get('language')) ?? 'vi';

    const rows = await db
      .select({
        id: posts.id,
        slug: posts.slug,
        type: posts.type,
        status: posts.status,
        publishedAt: posts.publishedAt,
        title: postTranslations.title,
        excerpt: postTranslations.excerpt,
        readingTime: postTranslations.readingTime,
        difficultyLevel: postTranslations.difficultyLevel,
        authorUsername: users.username,
      })
      .from(posts)
      .innerJoin(
        postTranslations,
        and(
          eq(posts.id, postTranslations.postId),
          eq(postTranslations.language, language),
        ),
      )
      .innerJoin(users, eq(posts.authorId, users.id))
      .orderBy(desc(posts.createdAt))
      .limit(200);

    return NextResponse.json({ data: rows });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to fetch posts';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const input = (await request.json()) as unknown;
    const payload = validatePayload(input);

    const publishedAt = parseMaybeDate(payload.publishedAt);
    const now = new Date();

    const created = await db.transaction(async (tx) => {
      const [post] = await tx
        .insert(posts)
        .values({
          slug: payload.slug,
          type: payload.postType,
          status: payload.status,
          authorId: session.userId,
          featuredImageUrl: payload.featuredImageUrl,
          publishedAt: payload.status === 'published' ? publishedAt : null,
          updatedAt: now,
        })
        .returning({ id: posts.id });

      const postId = post.id;

      await tx.insert(postTranslations).values([
        mapTranslationToRow(payload.translations.vi, 'vi', payload.postType),
        mapTranslationToRow(payload.translations.en, 'en', payload.postType),
      ].map((row) => ({ ...row, postId })));

      if (payload.categories.length > 0) {
        await tx.insert(postCategories).values(
          payload.categories.map((categoryId) => ({
            postId,
            categoryId,
          })),
        );
      }

      if (payload.tagIds.length > 0) {
        await tx.insert(postTags).values(
          payload.tagIds.map((tagId) => ({
            postId,
            tagId,
          })),
        );
      }

      if (payload.postType === 'fiction') {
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
          if (!chapterId) {
            throw new Error('Failed to insert fiction chapter');
          }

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

      return { postId };
    });

    return NextResponse.json({
      success: true,
      redirectUrl: `/${payload.languageForRedirect}/${payload.postType}/${payload.slug}`,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to create post';
    const status = message.includes('Unauthorized') ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}

