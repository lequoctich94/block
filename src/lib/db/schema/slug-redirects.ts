import { pgTable, uuid, varchar, timestamp, unique } from 'drizzle-orm/pg-core';
import { posts } from './posts';
import { postKinds } from './post-kinds';

export const postSlugRedirects = pgTable(
  'post_slug_redirects',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    postId: uuid('post_id')
      .notNull()
      .references(() => posts.id, { onDelete: 'cascade' }),
    postType: varchar('post_type', { length: 64 })
      .notNull()
      .references(() => postKinds.slug, { onDelete: 'restrict' }),
    fromSlug: varchar('from_slug', { length: 255 }).notNull(),
    toSlug: varchar('to_slug', { length: 255 }).notNull(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => ({
    uniquePostTypeFromSlug: unique().on(table.postType, table.fromSlug),
  }),
);

