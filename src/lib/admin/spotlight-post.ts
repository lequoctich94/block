import { ne } from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { posts } from '@/lib/db/schema';
import type * as schema from '@/lib/db/schema';

type DbTx = PostgresJsDatabase<typeof schema>;

export async function clearOtherSpotlights(
  tx: DbTx,
  exceptPostId?: string,
): Promise<void> {
  if (exceptPostId) {
    await tx
      .update(posts)
      .set({ isSpotlight: false })
      .where(ne(posts.id, exceptPostId));
    return;
  }

  await tx.update(posts).set({ isSpotlight: false });
}
