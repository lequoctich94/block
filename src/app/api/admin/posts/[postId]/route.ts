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
  categories,
  postKinds,
} from '@/lib/db/schema';
import {
  extractPostTypeSlugFromBody,
  mapTranslationToRow,
  parseMaybeDate,
  validatePostPayload,
} from '@/lib/admin/validate-post-payload';
import { clearOtherSpotlights } from '@/lib/admin/spotlight-post';
import { syncHomeFeatured } from '@/lib/admin/home-featured-post';

async function fetchKindBySlug(slug: string) {
  const [row] = await db
    .select({
      slug: postKinds.slug,
      supportsChapters: postKinds.supportsChapters,
      supportsDifficulty: postKinds.supportsDifficulty,
    })
    .from(postKinds)
    .where(eq(postKinds.slug, slug))
    .limit(1);
  return row ?? null;
}

async function fetchActiveKind(slug: string) {
  const [row] = await db
    .select({
      slug: postKinds.slug,
      supportsChapters: postKinds.supportsChapters,
      supportsDifficulty: postKinds.supportsDifficulty,
    })
    .from(postKinds)
    .where(and(eq(postKinds.slug, slug), eq(postKinds.isActive, true)))
    .limit(1);
  return row ?? null;
}

async function assertCategoriesMatchKind(
  categoryIds: string[],
  kindSlug: string,
) {
  if (categoryIds.length === 0) return;
  const rows = await db
    .select({ id: categories.id, type: categories.type })
    .from(categories)
    .where(inArray(categories.id, categoryIds));
  if (rows.length !== categoryIds.length) {
    throw new Error('One or more categories not found');
  }
  const bad = rows.find((r) => r.type !== kindSlug);
  if (bad) throw new Error('Category type must match post kind');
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

    const [existing] = await db
      .select({ id: posts.id, slug: posts.slug, type: posts.type })
      .from(posts)
      .where(eq(posts.id, postId))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    let bodyKindSlug: string;
    try {
      bodyKindSlug = extractPostTypeSlugFromBody(input);
    } catch {
      return NextResponse.json({ error: 'postType is required' }, { status: 400 });
    }

    if (bodyKindSlug !== existing.type) {
      return NextResponse.json(
        { error: 'Cannot change post type' },
        { status: 400 },
      );
    }

    const kindRow = await fetchActiveKind(existing.type);
    if (!kindRow) {
      return NextResponse.json(
        { error: 'Post kind is inactive or missing' },
        { status: 400 },
      );
    }

    const kind = {
      slug: kindRow.slug,
      supportsChapters: kindRow.supportsChapters,
      supportsDifficulty: kindRow.supportsDifficulty,
    };

    let payload;
    try {
      payload = validatePostPayload(input, kind);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Invalid payload';
      return NextResponse.json({ error: message }, { status: 400 });
    }

    const oldSlug = existing.slug;
    const newSlug = payload.slug;

    const publishedAt = parseMaybeDate(payload.publishedAt);
    const now = new Date();

    await assertCategoriesMatchKind(payload.categories, kind.slug);

    let savedPublishedAt: string | null = null;

    await db.transaction(async (tx) => {
      if (payload.isSpotlight) {
        await clearOtherSpotlights(tx, postId);
      }

      const homeFeatured = await syncHomeFeatured(tx, postId, {
        isHomeFeatured: payload.isHomeFeatured,
        homeFeaturedOrder: payload.homeFeaturedOrder,
      });

      const [updatedPost] = await tx
        .update(posts)
        .set({
          slug: newSlug,
          status: payload.status,
          featuredImageUrl: payload.featuredImageUrl,
          isSpotlight: payload.isSpotlight,
          isHomeFeatured: homeFeatured.isHomeFeatured,
          homeFeaturedOrder: homeFeatured.homeFeaturedOrder,
          publishedAt,
          updatedAt: now,
        })
        .where(eq(posts.id, postId))
        .returning({ publishedAt: posts.publishedAt });

      savedPublishedAt = updatedPost?.publishedAt
        ? updatedPost.publishedAt.toISOString()
        : null;

      await tx
        .delete(postTranslations)
        .where(eq(postTranslations.postId, postId));

      await tx.insert(postTranslations).values(
        [
          mapTranslationToRow(
            payload.translations.vi,
            'vi',
            kind.supportsDifficulty,
          ),
          mapTranslationToRow(
            payload.translations.en,
            'en',
            kind.supportsDifficulty,
          ),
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

      if (kind.supportsChapters) {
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
          if (!chapterId) throw new Error('Failed to insert chapter');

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
      redirectUrl: `/${payload.languageForRedirect}/admin/posts/${postId}/edit`,
      savedPublishedAt,
      savedContent: {
        vi: payload.translations.vi.content,
        en: payload.translations.en.content,
      },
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
        isSpotlight: posts.isSpotlight,
        publishedAt: posts.publishedAt,
      })
      .from(posts)
      .where(eq(posts.id, postId))
      .limit(1);

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    const kindMeta = await fetchKindBySlug(post.type);
    const supportsChapters = kindMeta?.supportsChapters ?? false;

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
    if (supportsChapters) {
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
