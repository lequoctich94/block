import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  unique,
} from 'drizzle-orm/pg-core';
import { languageEnum } from './posts';
import { postKinds } from './post-kinds';

export const categories = pgTable('categories', {
  id: uuid('id').defaultRandom().primaryKey(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  type: varchar('type', { length: 64 })
    .notNull()
    .references(() => postKinds.slug, { onDelete: 'restrict' }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const categoryTranslations = pgTable(
  'category_translations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    categoryId: uuid('category_id')
      .notNull()
      .references(() => categories.id, { onDelete: 'cascade' }),
    language: languageEnum('language').notNull(),
    name: varchar('name', { length: 255 }).notNull(),
    description: text('description'),
  },
  (table) => ({
    uniqueCategoryLanguage: unique().on(table.categoryId, table.language),
  })
);
