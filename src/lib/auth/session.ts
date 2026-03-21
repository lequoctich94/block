import crypto from 'crypto';
import { cookies } from 'next/headers';
import type { User } from '@/lib/db/types';

const ADMIN_SESSION_COOKIE = 'admin_session';
const ADMIN_SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours

interface AdminSessionPayload {
  userId: string;
  username: string;
  role: 'admin';
  exp: number;
}

function getSessionSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) {
    throw new Error('ADMIN_SESSION_SECRET environment variable is not set');
  }
  return secret;
}

function signPayload(payload: AdminSessionPayload): string {
  const secret = getSessionSecret();
  const data = JSON.stringify(payload);
  const sig = crypto.createHmac('sha256', secret).update(data).digest('hex');
  return Buffer.from(`${data}.${sig}`).toString('base64url');
}

function verifyToken(token: string): AdminSessionPayload | null {
  try {
    const secret = getSessionSecret();
    const decoded = Buffer.from(token, 'base64url').toString('utf8');
    const [data, sig] = decoded.split('.');
    if (!data || !sig) {
      return null;
    }

    const expectedSig = crypto
      .createHmac('sha256', secret)
      .update(data)
      .digest('hex');

    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) {
      return null;
    }

    const payload = JSON.parse(data) as AdminSessionPayload;
    if (Date.now() > payload.exp) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export async function createAdminSession(user: User): Promise<void> {
  if (user.role !== 'admin') {
    throw new Error('User is not admin');
  }

  const exp = Date.now() + ADMIN_SESSION_TTL_MS;
  const payload: AdminSessionPayload = {
    userId: user.id,
    username: user.username,
    role: 'admin',
    exp,
  };

  const token = signPayload(payload);
  const cookieStore = await cookies();

  cookieStore.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: ADMIN_SESSION_TTL_MS / 1000,
  });
}

export async function getAdminSession():
  Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) {
    return null;
  }
  return verifyToken(token);
}

export async function destroyAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}

