import { NextRequest, NextResponse } from 'next/server';
import { and, desc, eq, inArray } from 'drizzle-orm';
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
  postKinds,
  postSlugRedirects,
} from '@/lib/db/schema';
import { users } from '@/lib/db/schema/users';
import {
  extractPostTypeSlugFromBody,
  mapTranslationToRow,
  parseMaybeDate,
  validatePostPayload,
} from '@/lib/admin/validate-post-payload';
import { clearOtherSpotlights } from '@/lib/admin/spotlight-post';
import { syncHomeFeatured } from '@/lib/admin/home-featured-post';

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

export async function GET(request: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const langParam = searchParams.get('language');
    const language: 'vi' | 'en' =
      langParam === 'en' || langParam === 'vi' ? langParam : 'vi';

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
    let kindSlug: string;
    try {
      kindSlug = extractPostTypeSlugFromBody(input);
    } catch {
      return NextResponse.json({ error: 'postType is required' }, { status: 400 });
    }

    const kindRow = await fetchActiveKind(kindSlug);
    if (!kindRow) {
      return NextResponse.json(
        { error: 'Invalid or inactive post kind' },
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

    const publishedAt = parseMaybeDate(payload.publishedAt);
    const now = new Date();

    await assertCategoriesMatchKind(payload.categories, kind.slug);

    let createdPostId = '';
    let savedPublishedAt: string | null = null;

    await db.transaction(async (tx) => {
      if (payload.isSpotlight) {
        await clearOtherSpotlights(tx);
      }

      const [post] = await tx
        .insert(posts)
        .values({
          slug: payload.slug,
          type: payload.postType,
          status: payload.status,
          authorId: session.userId,
          featuredImageUrl: payload.featuredImageUrl,
          isSpotlight: payload.isSpotlight,
          isHomeFeatured: false,
          homeFeaturedOrder: null,
          publishedAt,
          updatedAt: now,
        })
        .returning({ id: posts.id, publishedAt: posts.publishedAt });

      const postId = post!.id;
      createdPostId = postId;
      savedPublishedAt = post.publishedAt ? post.publishedAt.toISOString() : null;

      if (payload.isHomeFeatured) {
        const resolved = await syncHomeFeatured(tx, postId, {
          isHomeFeatured: payload.isHomeFeatured,
          homeFeaturedOrder: payload.homeFeaturedOrder,
        });
        await tx
          .update(posts)
          .set({
            isHomeFeatured: resolved.isHomeFeatured,
            homeFeaturedOrder: resolved.homeFeaturedOrder,
          })
          .where(eq(posts.id, postId));
      }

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

      if (kind.supportsChapters) {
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
            throw new Error('Failed to insert chapter');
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

    });

    return NextResponse.json({
      success: true,
      redirectUrl: `/${payload.languageForRedirect}/admin/posts/${createdPostId}/edit`,
      savedPublishedAt,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to create post';
    const status = message.includes('Unauthorized') ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
