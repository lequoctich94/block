import { redirect } from 'next/navigation';
import { eq, and } from 'drizzle-orm';
import { db } from '@/lib/db/client';
import { getAdminSession } from '@/lib/auth/session';
import { categories, categoryTranslations, tags, tagTranslations } from '@/lib/db/schema';
import { AdminPostForm } from '@/components/admin/admin-post-form';

type Locale = 'vi' | 'en';
type PostType = 'science' | 'fiction';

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
  const type = parsedType.type === 'fiction' ? 'fiction' : 'science';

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
    .where(eq(categories.type, type))
    .orderBy(categories.slug);

  const tagsOptions = await db
    .select({
      id: tags.id,
      slug: tags.slug,
      name: tagTranslations.name,
    })
    .from(tags)
    .innerJoin(tagTranslations, and(eq(tags.id, tagTranslations.tagId), eq(tagTranslations.language, language)))
    .orderBy(tags.slug);

  return (
    <AdminPostForm
      initial={{
        mode: 'create',
        postType: type,
        locale: language,
        slug: '',
        status: 'draft',
        featuredImageUrl: '',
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
        chapters: type === 'fiction' ? [] : undefined,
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

