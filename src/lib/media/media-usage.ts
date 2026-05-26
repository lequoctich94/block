import { eq, sql } from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import * as schema from '@/lib/db/schema';
import { mediaAssets } from '@/lib/db/schema';

export type MediaReferenceCounts = {
  postFeatured: number;
  categoryFeatured: number;
  kindFeatured: number;
  blocks: number;
};

type Db = PostgresJsDatabase<typeof schema>;

export function totalMediaReferences(c: MediaReferenceCounts): number {
  return (
    c.postFeatured + c.categoryFeatured + c.kindFeatured + c.blocks
  );
}

/**
 * Reference counts for a media row. Returns null if the asset id does not exist.
 */
export async function getMediaReferenceCounts(
  db: Db,
  mediaId: string,
): Promise<MediaReferenceCounts | null> {
  const [row] = await db
    .select({
      id: mediaAssets.id,
      postFeatured: sql<number>`(
        select count(*)::int from posts p where p.featured_image_id = ${mediaId}
      )`,
      categoryFeatured: sql<number>`(
        select count(*)::int from categories c where c.image_id = ${mediaId}
      )`,
      kindFeatured: sql<number>`(
        select count(*)::int from post_kinds k where k.image_id = ${mediaId}
      )`,
      blocks: sql<number>`(
        select count(*)::int from post_media_blocks b where b.media_id = ${mediaId}
      )`,
    })
    .from(mediaAssets)
    .where(eq(mediaAssets.id, mediaId))
    .limit(1);

  if (!row) return null;
  return {
    postFeatured: Number(row.postFeatured ?? 0),
    categoryFeatured: Number(row.categoryFeatured ?? 0),
    kindFeatured: Number(row.kindFeatured ?? 0),
    blocks: Number(row.blocks ?? 0),
  };
}
