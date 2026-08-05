import { NextResponse } from 'next/server';
import { incrementPostViewCountBySlug } from '@/lib/posts/post-views';

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await params;
    const ok = await incrementPostViewCountBySlug(slug);
    if (!ok) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Failed to record view' }, { status: 500 });
  }
}
