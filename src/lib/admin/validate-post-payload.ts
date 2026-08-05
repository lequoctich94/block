export type PostStatus = 'draft' | 'published' | 'archived';
export type Language = 'vi' | 'en';
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

export type PostKindFlags = {
  slug: string;
  supportsChapters: boolean;
  supportsDifficulty: boolean;
};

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

export type CreateOrUpdatePostPayload = {
  /** post_kinds.slug */
  postType: string;
  status: PostStatus;
  slug: string;
  featuredImageUrl: string | null;
  isSpotlight: boolean;
  isHomeFeatured: boolean;
  homeFeaturedOrder: number | null;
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

export function extractPostTypeSlugFromBody(body: unknown): string {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new Error('Invalid request body');
  }
  const obj = body as Record<string, unknown>;
  const raw = obj.postType;
  if (typeof raw !== 'string' || raw.trim().length === 0) {
    throw new Error('postType is required');
  }
  return raw.trim().toLowerCase();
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

export function parseMaybeDate(value: string | null): Date | null {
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

export function mapTranslationToRow(
  translation: AdminTranslationInput,
  language: Language,
  supportsDifficulty: boolean,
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
      supportsDifficulty ? translation.difficultyLevel ?? null : null,
  };
}

export function validatePostPayload(
  input: unknown,
  kind: PostKindFlags,
): CreateOrUpdatePostPayload {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Invalid request body');
  }

  const obj = input as Record<string, unknown>;

  let postType: string;
  try {
    postType = extractPostTypeSlugFromBody(input);
  } catch {
    throw new Error('postType is invalid');
  }

  if (postType !== kind.slug) {
    throw new Error('postType mismatch');
  }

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

  const isSpotlight = obj.isSpotlight === true;
  const isHomeFeatured = obj.isHomeFeatured === true;
  const homeFeaturedOrderRaw = obj.homeFeaturedOrder;
  const homeFeaturedOrder =
    typeof homeFeaturedOrderRaw === 'number' && Number.isFinite(homeFeaturedOrderRaw)
      ? Math.floor(homeFeaturedOrderRaw)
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
      difficultyLevel: kind.supportsDifficulty
        ? assertDifficultyLevel(t.difficultyLevel)
        : undefined,
    };
  };

  const vi = parseTranslation(viUnknown, 'vi');
  const en = parseTranslation(enUnknown, 'en');

  const chaptersUnknown = obj.chapters;
  const chapters: ChapterInput[] = [];
  if (kind.supportsChapters) {
    if (!Array.isArray(chaptersUnknown)) {
      throw new Error('chapters is required when this kind supports chapters');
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
    isSpotlight,
    isHomeFeatured,
    homeFeaturedOrder: isHomeFeatured ? homeFeaturedOrder : null,
    publishedAt,
    categories,
    tagIds,
    translations: { vi, en },
    chapters,
    languageForRedirect,
  };
}
