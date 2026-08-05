import { and, eq, ne } from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { posts } from '@/lib/db/schema';
import type * as schema from '@/lib/db/schema';

type DbTx = PostgresJsDatabase<typeof schema>;

export const HOME_FEATURED_LIMIT = 4;

export type HomeFeaturedSyncInput = {
  isHomeFeatured: boolean;
  homeFeaturedOrder: number | null;
};

export type HomeFeaturedSyncResult = {
  isHomeFeatured: boolean;
  homeFeaturedOrder: number | null;
};

function normalizeOrder(value: number | null): number | null {
  if (value == null || !Number.isFinite(value)) return null;
  const order = Math.floor(value);
  if (order < 1 || order > HOME_FEATURED_LIMIT) return null;
  return order;
}

export async function syncHomeFeatured(
  tx: DbTx,
  postId: string,
  input: HomeFeaturedSyncInput,
): Promise<HomeFeaturedSyncResult> {
  if (!input.isHomeFeatured) {
    return { isHomeFeatured: false, homeFeaturedOrder: null };
  }

  const pinned = await tx
    .select({
      id: posts.id,
      homeFeaturedOrder: posts.homeFeaturedOrder,
    })
    .from(posts)
    .where(eq(posts.isHomeFeatured, true));

  const others = pinned.filter((row) => row.id !== postId);
  const alreadyPinned = pinned.some((row) => row.id === postId);

  if (!alreadyPinned && others.length >= HOME_FEATURED_LIMIT) {
    throw new Error(
      `At most ${HOME_FEATURED_LIMIT} posts can appear in the "Featured articles" section`,
    );
  }

  let order = normalizeOrder(input.homeFeaturedOrder);
  if (order == null) {
    const used = new Set(
      others
        .map((row) => row.homeFeaturedOrder)
        .filter((value): value is number => value != null),
    );
    for (let slot = 1; slot <= HOME_FEATURED_LIMIT; slot += 1) {
      if (!used.has(slot)) {
        order = slot;
        break;
      }
    }
  }

  if (order == null) {
    throw new Error('No available slot in the "Featured articles" section');
  }

  const conflict = others.find((row) => row.homeFeaturedOrder === order);
  if (conflict) {
    const currentPost = pinned.find((row) => row.id === postId);
    const swapOrder = currentPost?.homeFeaturedOrder ?? null;
    await tx
      .update(posts)
      .set({ homeFeaturedOrder: swapOrder })
      .where(eq(posts.id, conflict.id));
  }

  return { isHomeFeatured: true, homeFeaturedOrder: order };
}
