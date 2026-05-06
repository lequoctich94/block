import {
  pgTable,
  varchar,
  boolean,
  integer,
  timestamp,
} from 'drizzle-orm/pg-core';

/** URL segment + FK target for posts.type / categories.type */
export const postKinds = pgTable('post_kinds', {
  slug: varchar('slug', { length: 64 }).primaryKey(),
  labelVi: varchar('label_vi', { length: 255 }).notNull(),
  labelEn: varchar('label_en', { length: 255 }).notNull(),
  supportsChapters: boolean('supports_chapters').notNull().default(false),
  supportsDifficulty: boolean('supports_difficulty').notNull().default(false),
  sortOrder: integer('sort_order').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});
