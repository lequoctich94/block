import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcrypt';
import { db } from '@/lib/db/client';
import { users } from '@/lib/db/schema';
import { eq, or } from 'drizzle-orm';
import { createAdminSession } from '@/lib/auth/session';

interface LoginBody {
  usernameOrEmail: string;
  password: string;
}

function parseBody(json: unknown): LoginBody {
  if (!json || typeof json !== 'object' || Array.isArray(json)) {
    throw new Error('Invalid request body');
  }

  const { usernameOrEmail, password } = json as {
    usernameOrEmail?: unknown;
    password?: unknown;
  };

  if (typeof usernameOrEmail !== 'string' || usernameOrEmail.trim().length === 0) {
    throw new Error('usernameOrEmail is required');
  }

  if (typeof password !== 'string' || password.length === 0) {
    throw new Error('password is required');
  }

  return {
    usernameOrEmail: usernameOrEmail.trim(),
    password,
  };
}

export async function POST(request: NextRequest) {
  try {
    const json = await request.json();
    const { usernameOrEmail, password } = parseBody(json);

    const matchedUsers = await db
      .select()
      .from(users)
      .where(
        or(
          eq(users.username, usernameOrEmail),
          eq(users.email, usernameOrEmail),
        ),
      )
      .limit(1);

    const user = matchedUsers[0];

    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    await createAdminSession(user);

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message.includes('Invalid')) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ error: 'Failed to login' }, { status: 500 });
  }
}

