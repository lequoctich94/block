import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth/session';
import { db } from '@/lib/db/client';
import { mediaAssets } from '@/lib/db/schema';
import { saveUploadedImage } from '@/lib/media/local-storage';

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5MB

export async function POST(request: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const rawFile = formData.get('file');
    if (!(rawFile instanceof File)) {
      return NextResponse.json({ error: 'file is required' }, { status: 400 });
    }
    if (rawFile.size <= 0) {
      return NextResponse.json({ error: 'file is empty' }, { status: 400 });
    }
    if (rawFile.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: 'file too large (max 5MB)' },
        { status: 413 },
      );
    }

    const altRaw = formData.get('alt');
    const alt = typeof altRaw === 'string' ? altRaw.trim() : '';

    const saved = await saveUploadedImage(rawFile);

    const [inserted] = await db
      .insert(mediaAssets)
      .values({
        storageProvider: 'local',
        storageKey: saved.storageKey,
        url: saved.url,
        alt: alt || null,
        mimeType: saved.mimeType,
        size: saved.size,
        width: saved.width,
        height: saved.height,
        createdBy: session.userId,
      })
      .returning({
        id: mediaAssets.id,
        url: mediaAssets.url,
        alt: mediaAssets.alt,
        width: mediaAssets.width,
        height: mediaAssets.height,
        mimeType: mediaAssets.mimeType,
        size: mediaAssets.size,
        storageKey: mediaAssets.storageKey,
      });

    return NextResponse.json({ success: true, data: inserted });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Upload failed';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
