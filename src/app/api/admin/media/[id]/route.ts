import { NextRequest, NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { getAdminSession } from '@/lib/auth/session';
import { db } from '@/lib/db/client';
import { mediaAssets } from '@/lib/db/schema';
import {
  getMediaReferenceCounts,
  totalMediaReferences,
} from '@/lib/media/media-usage';
import { deleteLocalStoredImage } from '@/lib/media/local-storage';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const [asset] = await db
      .select({
        id: mediaAssets.id,
        url: mediaAssets.url,
        alt: mediaAssets.alt,
        mimeType: mediaAssets.mimeType,
        size: mediaAssets.size,
        width: mediaAssets.width,
        height: mediaAssets.height,
        createdAt: mediaAssets.createdAt,
      })
      .from(mediaAssets)
      .where(and(eq(mediaAssets.id, id), eq(mediaAssets.isDeleted, false)))
      .limit(1);

    if (!asset) {
      return NextResponse.json({ error: 'Media not found' }, { status: 404 });
    }

    const usage = await getMediaReferenceCounts(db, id);
    const totalRefs = usage ? totalMediaReferences(usage) : 0;

    return NextResponse.json({
      data: {
        asset,
        usage,
        totalRefs,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch media';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const [existing] = await db
      .select({
        id: mediaAssets.id,
        storageProvider: mediaAssets.storageProvider,
        storageKey: mediaAssets.storageKey,
      })
      .from(mediaAssets)
      .where(eq(mediaAssets.id, id))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: 'Media not found' }, { status: 404 });
    }

    const usage = await getMediaReferenceCounts(db, id);
    const totalRefs = usage ? totalMediaReferences(usage) : 0;
    if (totalRefs > 0) {
      return NextResponse.json(
        { error: 'Cannot delete media that is still referenced' },
        { status: 409 },
      );
    }

    if (existing.storageProvider === 'local') {
      await deleteLocalStoredImage(existing.storageKey);
    }

    await db.delete(mediaAssets).where(eq(mediaAssets.id, id));

    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete media';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
