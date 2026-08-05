import { redirect } from 'next/navigation';
import { and, asc, eq } from 'drizzle-orm';
import { db } from '@/lib/db/client';
import { getAdminSession } from '@/lib/auth/session';
import {
  categories,
  categoryTranslations,
  tags,
  tagTranslations,
  postKinds,
} from '@/lib/db/schema';
import { AdminPostForm } from '@/components/admin/admin-post-form';
import { getActivePostKindBySlug } from '@/lib/db/resolve-post-kind';

type Locale = 'vi' | 'en';

export default async function AdminPostNewPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ type?: string }>;
}) {
  const { locale } = await params;
  const language = locale as Locale;
  const session = await getAdminSession();

  if (!session) {
    redirect(`/${locale}/admin/login`);
  }

  const parsedType = await searchParams;
  const requested = parsedType.type?.trim().toLowerCase() ?? 'science';
  let kind = await getActivePostKindBySlug(requested);

  if (!kind) {
    const [first] = await db
      .select()
      .from(postKinds)
      .where(eq(postKinds.isActive, true))
      .orderBy(asc(postKinds.sortOrder), asc(postKinds.slug))
      .limit(1);
    if (first) {
      redirect(
        `/${locale}/admin/posts/new?type=${encodeURIComponent(first.slug)}`,
      );
    }
    redirect(`/${locale}/admin/post-kinds`);
  }

  const type = kind.slug;

  const categoriesOptions = await db
    .select({
      id: categories.id,
      slug: categories.slug,
      name: categoryTranslations.name,
    })
    .from(categories)
    .innerJoin(
      categoryTranslations,
      and(
        eq(categories.id, categoryTranslations.categoryId),
        eq(categoryTranslations.language, language),
      ),
    )
    .where(eq(categories.type, type))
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

  return (
    <AdminPostForm
      supportsChapters={kind.supportsChapters}
      supportsDifficulty={kind.supportsDifficulty}
      initial={{
        mode: 'create',
        postType: type,
        locale: language,
        slug: '',
        status: 'draft',
        featuredImageUrl: '',
        isSpotlight: false,
        isHomeFeatured: false,
        homeFeaturedOrder: null,
        publishedAt: '',
        categories: [],
        tagIds: [],
        translations: {
          vi: {
            title: '',
            excerpt: '',
            content: '',
            metaTitle: '',
            metaDescription: '',
            readingTime: 0,
            difficultyLevel: 'intermediate',
          },
          en: {
            title: '',
            excerpt: '',
            content: '',
            metaTitle: '',
            metaDescription: '',
            readingTime: 0,
            difficultyLevel: 'intermediate',
          },
        },
        chapters: kind.supportsChapters ? [] : undefined,
      }}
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
