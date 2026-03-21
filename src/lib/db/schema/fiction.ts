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
import { posts } from './posts';
import { languageEnum } from './posts';

export const fictionChapters = pgTable(
  'fiction_chapters',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    postId: uuid('post_id')
      .notNull()
      .references(() => posts.id, { onDelete: 'cascade' }),
    chapterNumber: integer('chapter_number').notNull(),
    slug: varchar('slug', { length: 255 }).notNull(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => ({
    uniquePostChapter: unique().on(table.postId, table.chapterNumber),
  })
);

export const fictionChapterTranslations = pgTable(
  'fiction_chapter_translations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    chapterId: uuid('chapter_id')
      .notNull()
      .references(() => fictionChapters.id, { onDelete: 'cascade' }),
    language: languageEnum('language').notNull(),
    title: varchar('title', { length: 500 }).notNull(),
    content: text('content').notNull(), // MDX content
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => ({
    uniqueChapterLanguage: unique().on(table.chapterId, table.language),
  })
);
