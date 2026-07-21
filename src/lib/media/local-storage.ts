import { mkdir, writeFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { getImageDimensionsFromBuffer } from '@/lib/media/image-dimensions-from-buffer';

const PUBLIC_DIR = path.join(process.cwd(), 'public');
const UPLOADS_ROOT = path.join(PUBLIC_DIR, 'uploads');

function getDatePrefix(date = new Date()): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `${y}/${m}`;
}

function extFromMimeType(mimeType: string): string | null {
  switch (mimeType) {
    case 'image/jpeg':
      return 'jpg';
    case 'image/png':
      return 'png';
    case 'image/webp':
      return 'webp';
    default:
      return null;
  }
}

export async function saveUploadedImage(file: File): Promise<{
  storageKey: string;
  url: string;
  size: number;
  mimeType: string;
  width: number | null;
  height: number | null;
}> {
  const mimeType = file.type;
  const ext = extFromMimeType(mimeType);
  if (!ext) {
    throw new Error('Unsupported file type. Only jpg, png, webp are allowed.');
  }

  const arrayBuffer = await file.arrayBuffer();
  const bytes = Buffer.from(arrayBuffer);
  const size = bytes.byteLength;
  const dimensions = getImageDimensionsFromBuffer(bytes, mimeType);

  const prefix = getDatePrefix();
  const filename = `${randomUUID()}.${ext}`;
  const storageKey = `${prefix}/${filename}`;
  const targetDir = path.join(UPLOADS_ROOT, prefix);
  const fullPath = path.join(targetDir, filename);

  await mkdir(targetDir, { recursive: true });
  await writeFile(fullPath, bytes);

  return {
    storageKey,
    url: `/uploads/${storageKey.replace(/\\/g, '/')}`,
    size,
    mimeType,
    width: dimensions?.width ?? null,
    height: dimensions?.height ?? null,
  };
}

export async function deleteLocalStoredImage(storageKey: string): Promise<void> {
  const normalized = storageKey.replace(/\//g, path.sep);
  const fullPath = path.join(UPLOADS_ROOT, normalized);
  try {
    await unlink(fullPath);
  } catch (error) {
    const e = error as NodeJS.ErrnoException;
    if (e?.code !== 'ENOENT') {
      throw error;
    }
  }
}
