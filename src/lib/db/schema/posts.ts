import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  integer,
  pgEnum,
  unique,
} from 'drizzle-orm/pg-core';
import { users } from './users';

export const postTypeEnum = pgEnum('post_type', ['science', 'fiction']);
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
  type: postTypeEnum('type').notNull(),
  status: postStatusEnum('status').notNull().default('draft'),
  authorId: uuid('author_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  featuredImageUrl: text('featured_image_url'),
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
