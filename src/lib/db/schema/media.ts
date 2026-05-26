import {
  boolean,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { users } from './users';

export const mediaStorageProviderEnum = pgEnum('media_storage_provider', [
  'local',
  's3',
  'r2',
]);

export const mediaAssets = pgTable('media_assets', {
  id: uuid('id').defaultRandom().primaryKey(),
  storageProvider: mediaStorageProviderEnum('storage_provider')
    .notNull()
    .default('local'),
  storageKey: varchar('storage_key', { length: 1024 }).notNull().unique(),
  url: text('url').notNull(),
  alt: text('alt'),
  mimeType: varchar('mime_type', { length: 128 }).notNull(),
  size: integer('size').notNull(),
  width: integer('width'),
  height: integer('height'),
  createdBy: uuid('created_by').references(() => users.id, { onDelete: 'set null' }),
  isDeleted: boolean('is_deleted').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  deletedAt: timestamp('deleted_at'),
});
