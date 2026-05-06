import { and, eq } from 'drizzle-orm';
import { db } from '@/lib/db/client';
import { postKinds } from '@/lib/db/schema';

export async function getActivePostKindBySlug(slug: string) {
  const [row] = await db
    .select()
    .from(postKinds)
    .where(and(eq(postKinds.slug, slug), eq(postKinds.isActive, true)))
    .limit(1);
  return row ?? null;
}
