import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  integer,
  boolean,
  pgEnum,
  unique,
} from 'drizzle-orm/pg-core';
import { users } from './users';
import { postKinds } from './post-kinds';

export const postStatusEnum = pgEnum('post_status', ['draft', 'published', 'archived']);
export const languageEnum = pgEnum('language', ['vi', 'en']);
export const difficultyLevelEnum = pgEnum('difficulty_level', [
  'beginner',
  'intermediate',
  'advanced',
]);

export const posts = pgTable('posts', {
  id: uuid('id').defaultRandom().primaryKey(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  type: varchar('type', { length: 64 })
    .notNull()
    .references(() => postKinds.slug, { onDelete: 'restrict' }),
  status: postStatusEnum('status').notNull().default('draft'),
  authorId: uuid('author_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  featuredImageUrl: text('featured_image_url'),
  isSpotlight: boolean('is_spotlight').notNull().default(false),
  isHomeFeatured: boolean('is_home_most_viewed').notNull().default(false),
  homeFeaturedOrder: integer('home_most_viewed_order'),
  viewCount: integer('view_count').notNull().default(0),
  publishedAt: timestamp('published_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const postTranslations = pgTable(
  'post_translations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    postId: uuid('post_id')
      .notNull()
      .references(() => posts.id, { onDelete: 'cascade' }),
    language: languageEnum('language').notNull(),
    title: varchar('title', { length: 500 }).notNull(),
    excerpt: text('excerpt'),
    content: text('content').notNull(), // MDX content
    metaTitle: varchar('meta_title', { length: 500 }),
    metaDescription: text('meta_description'),
    readingTime: integer('reading_time'), // minutes
    difficultyLevel: difficultyLevelEnum('difficulty_level'), // only for science posts
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => ({
    uniquePostLanguage: unique().on(table.postId, table.language),
  })
);
