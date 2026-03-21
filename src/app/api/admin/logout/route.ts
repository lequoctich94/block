import { NextRequest, NextResponse } from 'next/server';
import { destroyAdminSession } from '@/lib/auth/session';

export async function POST(_request: NextRequest) {
  await destroyAdminSession();

  return NextResponse.json({ success: true });
}

