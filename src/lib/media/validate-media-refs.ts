import { and, eq, inArray } from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import * as schema from '@/lib/db/schema';
import { mediaAssets } from '@/lib/db/schema';

type Db = PostgresJsDatabase<typeof schema>;

/**
 * Ensures every id points to a non-deleted media_assets row.
 */
export async function assertMediaIdsValid(
  db: Db,
  ids: (string | null | undefined)[],
): Promise<void> {
  const unique = [
    ...new Set(
      ids.filter((x): x is string => typeof x === 'string' && x.trim().length > 0),
    ),
  ];
  if (unique.length === 0) return;

  const rows = await db
    .select({ id: mediaAssets.id })
    .from(mediaAssets)
    .where(and(inArray(mediaAssets.id, unique), eq(mediaAssets.isDeleted, false)));

  if (rows.length !== unique.length) {
    throw new Error('Invalid or deleted media ID');
  }
}
