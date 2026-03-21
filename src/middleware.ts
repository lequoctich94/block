import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { routing } from './i18n/routing';

const intlMiddleware = createMiddleware(routing);

type PostType = 'science' | 'fiction';

function parseLocaleAndPath(
  pathname: string,
):
  | { locale: 'vi' | 'en'; type: PostType; slug: string; chapterSlug?: string }
  | null {
  const match = pathname.match(
    /^\/(vi|en)\/(science|fiction)\/([^/]+)(?:\/([^/]+))?$/,
  );
  if (!match) return null;

  const locale = match[1] as 'vi' | 'en';
  const type = match[2] as PostType;
  const slug = match[3];
  const chapterSlug = match[4];

  if (type === 'fiction' && chapterSlug) {
    return { locale, type, slug, chapterSlug };
  }

  return { locale, type, slug };
}

export default async function middleware(req: NextRequest) {
  const parsed = parseLocaleAndPath(req.nextUrl.pathname);

  if (parsed) {
    const { locale, type, slug, chapterSlug } = parsed;
    const apiUrl = new URL('/api/slug-redirect', req.nextUrl.origin);
    apiUrl.searchParams.set('type', type);
    apiUrl.searchParams.set('slug', slug);

    try {
      const res = await fetch(apiUrl.toString(), { method: 'GET' });
      if (res.ok) {
        const data: { redirectToSlug?: string | null } = await res.json();
        if (data.redirectToSlug && data.redirectToSlug !== slug) {
          const newSlug = data.redirectToSlug;
          const newPath =
            type === 'fiction' && chapterSlug
              ? `/${locale}/fiction/${newSlug}/${chapterSlug}`
              : `/${locale}/${type}/${newSlug}`;

          return NextResponse.redirect(
            new URL(newPath, req.nextUrl.origin),
            308,
          );
        }
      }
    } catch {
      // If lookup fails, just continue with normal i18n middleware.
    }
  }

  return intlMiddleware(req);
}

export const config = {
  // Match only internationalized pathnames
  matcher: ['/', '/(vi|en)/:path*'],
};

