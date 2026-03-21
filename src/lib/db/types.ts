import type { InferSelectModel, InferInsertModel } from 'drizzle-orm';
import * as schema from './schema';

// Users
export type User = InferSelectModel<typeof schema.users>;
export type NewUser = InferInsertModel<typeof schema.users>;

// Posts
export type Post = InferSelectModel<typeof schema.posts>;
export type NewPost = InferInsertModel<typeof schema.posts>;
export type PostTranslation = InferSelectModel<typeof schema.postTranslations>;
export type NewPostTranslation = InferInsertModel<typeof schema.postTranslations>;

// Categories
export type Category = InferSelectModel<typeof schema.categories>;
export type NewCategory = InferInsertModel<typeof schema.categories>;
export type CategoryTranslation = InferSelectModel<typeof schema.categoryTranslations>;
export type NewCategoryTranslation = InferInsertModel<typeof schema.categoryTranslations>;

// Tags
export type Tag = InferSelectModel<typeof schema.tags>;
export type NewTag = InferInsertModel<typeof schema.tags>;
export type TagTranslation = InferSelectModel<typeof schema.tagTranslations>;
export type NewTagTranslation = InferInsertModel<typeof schema.tagTranslations>;

// Fiction
export type FictionChapter = InferSelectModel<typeof schema.fictionChapters>;
export type NewFictionChapter = InferInsertModel<typeof schema.fictionChapters>;
export type FictionChapterTranslation = InferSelectModel<
  typeof schema.fictionChapterTranslations
>;
export type NewFictionChapterTranslation = InferInsertModel<
  typeof schema.fictionChapterTranslations
>;

// Relations
export type PostWithTranslations = Post & {
  translations: PostTranslation[];
};

export type PostWithDetails = Post & {
  translations: PostTranslation[];
  author: User;
  categories: (Category & { translations: CategoryTranslation[] })[];
  tags: (Tag & { translations: TagTranslation[] })[];
};

export type FictionChapterWithTranslations = FictionChapter & {
  translations: FictionChapterTranslation[];
};

// Slug redirects
export type PostSlugRedirect = InferSelectModel<
  typeof schema.postSlugRedirects
>;
export type NewPostSlugRedirect = InferInsertModel<
  typeof schema.postSlugRedirects
>;
