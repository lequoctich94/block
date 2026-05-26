import {
  integer,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core';
import { posts, languageEnum } from './posts';
import { mediaAssets } from './media';

export const postMediaBlocks = pgTable(
  'post_media_blocks',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    postId: uuid('post_id')
      .notNull()
      .references(() => posts.id, { onDelete: 'cascade' }),
    language: languageEnum('language').notNull(),
    position: integer('position').notNull(),
    mediaId: uuid('media_id')
      .notNull()
      .references(() => mediaAssets.id, { onDelete: 'restrict' }),
    caption: text('caption'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => ({
    uniquePostLanguagePosition: unique().on(
      table.postId,
      table.language,
      table.position,
    ),
  }),
);
