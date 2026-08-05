import { redirect } from 'next/navigation';
import { db } from '@/lib/db/client';
import { getAdminSession } from '@/lib/auth/session';
import {
  posts,
  postTranslations,
  postKinds,
  categories,
  categoryTranslations,
  tags,
  tagTranslations,
  postCategories,
  postTags,
  fictionChapters,
  fictionChapterTranslations,
} from '@/lib/db/schema';
import { and, asc, eq, inArray } from 'drizzle-orm';
import { AdminPostForm } from '@/components/admin/admin-post-form';

type Locale = 'vi' | 'en';
type PostStatus = 'draft' | 'published' | 'archived';

function toLocalDateTimeInput(value: Date | null): string {
  if (!value) return '';
  return value.toISOString().slice(0, 16);
}

export default async function AdminPostEditPage({
  params,
}: {
  params: Promise<{ locale: string; postId: string }>;
}) {
  const { locale, postId } = await params;
  const language = locale as Locale;
  const session = await getAdminSession();

  if (!session) {
    redirect(`/${locale}/admin/login`);
  }

  const [post] = await db
    .select({
      id: posts.id,
      slug: posts.slug,
      type: posts.type,
      status: posts.status,
      featuredImageUrl: posts.featuredImageUrl,
      isSpotlight: posts.isSpotlight,
      isHomeFeatured: posts.isHomeFeatured,
      homeFeaturedOrder: posts.homeFeaturedOrder,
      publishedAt: posts.publishedAt,
    })
    .from(posts)
    .where(eq(posts.id, postId))
    .limit(1);

  if (!post) {
    redirect(`/${locale}/admin/posts`);
  }

  const postType = post.type;

  const [kindMeta] = await db
    .select({
      slug: postKinds.slug,
      supportsChapters: postKinds.supportsChapters,
      supportsDifficulty: postKinds.supportsDifficulty,
    })
    .from(postKinds)
    .where(eq(postKinds.slug, post.type))
    .limit(1);

  const supportsChapters = kindMeta?.supportsChapters ?? false;
  const supportsDifficulty = kindMeta?.supportsDifficulty ?? false;

  const [viTr, enTr] = await Promise.all([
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
      .where(and(eq(postTranslations.postId, postId), eq(postTranslations.language, 'vi')))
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
      .where(and(eq(postTranslations.postId, postId), eq(postTranslations.language, 'en')))
      .limit(1),
  ]);

  const vi = viTr[0];
  const en = enTr[0];

  const categoryRows = await db
    .select({ categoryId: postCategories.categoryId })
    .from(postCategories)
    .where(eq(postCategories.postId, postId));

  const tagRows = await db
    .select({ tagId: postTags.tagId })
    .from(postTags)
    .where(eq(postTags.postId, postId));

  const categoriesSelected = categoryRows.map((r) => r.categoryId);
  const tagIdsSelected = tagRows.map((r) => r.tagId);

  const categoriesOptions = await db
    .select({
      id: categories.id,
      slug: categories.slug,
      name: categoryTranslations.name,
    })
    .from(categories)
    .innerJoin(
      categoryTranslations,
      and(eq(categories.id, categoryTranslations.categoryId), eq(categoryTranslations.language, language)),
    )
    .where(eq(categories.type, postType))
    .orderBy(categories.slug);

  const tagsOptions = await db
    .select({
      id: tags.id,
      slug: tags.slug,
      name: tagTranslations.name,
    })
    .from(tags)
    .innerJoin(
      tagTranslations,
      and(eq(tags.id, tagTranslations.tagId), eq(tagTranslations.language, language)),
    )
    .orderBy(tags.slug);

  let chapters:
    | Array<{
        id: string;
        chapterNumber: number;
        slug: string;
        translations: {
          vi: { title: string; content: string };
          en: { title: string; content: string };
        };
      }>
    | undefined;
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

    if (chaptersBase.length === 0) {
      chapters = [];
    } else {
      const chapterIds = chaptersBase.map((c) => c.id);
      const [viChTranslations, enChTranslations] = await Promise.all([
        db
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
          ),
        db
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
          ),
      ]);

      const viMap = new Map(
        viChTranslations.map(
          (t) =>
            [t.chapterId, { title: t.title, content: t.content }] as const,
        ),
      );
      const enMap = new Map(
        enChTranslations.map(
          (t) =>
            [t.chapterId, { title: t.title, content: t.content }] as const,
        ),
      );

      chapters = chaptersBase.map((ch) => {
        const viTr = viMap.get(ch.id);
        const enTr = enMap.get(ch.id);
        return {
          id: ch.id,
          chapterNumber: ch.chapterNumber,
          slug: ch.slug,
          translations: {
            vi: {
              title: viTr?.title ?? '',
              content: viTr?.content ?? '',
            },
            en: {
              title: enTr?.title ?? '',
              content: enTr?.content ?? '',
            },
          },
        };
      });
    }
  }

  if (!vi || !en) {
    redirect(`/${locale}/admin/posts`);
  }

  return (
    <AdminPostForm
      initial={{
        mode: 'edit',
        postType,
        postId,
        locale: language,
        slug: post.slug,
        status: post.status as PostStatus,
        featuredImageUrl: post.featuredImageUrl ?? '',
        isSpotlight: post.isSpotlight,
        isHomeFeatured: post.isHomeFeatured,
        homeFeaturedOrder: post.homeFeaturedOrder,
        publishedAt: toLocalDateTimeInput(post.publishedAt),
        categories: categoriesSelected,
        tagIds: tagIdsSelected,
        translations: {
          vi: {
            title: vi.title,
            excerpt: vi.excerpt ?? '',
            content: vi.content,
            metaTitle: vi.metaTitle ?? '',
            metaDescription: vi.metaDescription ?? '',
            readingTime: vi.readingTime ?? 0,
            difficultyLevel:
              supportsDifficulty ? (vi.difficultyLevel ?? 'intermediate') : undefined,
          },
          en: {
            title: en.title,
            excerpt: en.excerpt ?? '',
            content: en.content,
            metaTitle: en.metaTitle ?? '',
            metaDescription: en.metaDescription ?? '',
            readingTime: en.readingTime ?? 0,
            difficultyLevel:
              supportsDifficulty ? (en.difficultyLevel ?? 'intermediate') : undefined,
          },
        },
        chapters: supportsChapters ? chapters : undefined,
      }}
      supportsChapters={supportsChapters}
      supportsDifficulty={supportsDifficulty}
      categoriesOptions={categoriesOptions.map((c) => ({
        id: c.id,
        slug: c.slug,
        name: c.name,
      }))}
      tagsOptions={tagsOptions.map((t) => ({
        id: t.id,
        slug: t.slug,
        name: t.name,
      }))}
    />
  );
}

