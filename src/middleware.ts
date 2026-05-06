import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { routing } from './i18n/routing';
import { RESERVED_KIND_SLUGS } from './lib/post-kind-rules';

const intlMiddleware = createMiddleware(routing);

function parseLocalizedPostDetailPath(pathname: string): {
  locale: 'vi' | 'en';
  kind: string;
  slug: string;
  chapterSlug?: string;
} | null {
  const match = pathname.match(/^\/(vi|en)\/([^/]+)\/([^/]+)(?:\/([^/]+))?$/);
  if (!match) return null;

  const locale = match[1] as 'vi' | 'en';
  const kind = match[2];
  if (RESERVED_KIND_SLUGS.has(kind)) return null;

  const slug = match[3];
  const chapterSlug = match[4];

  return { locale, kind, slug, chapterSlug };
}

export default async function middleware(req: NextRequest) {
  const parsed = parseLocalizedPostDetailPath(req.nextUrl.pathname);

  if (parsed) {
    const { locale, kind, slug, chapterSlug } = parsed;
    const apiUrl = new URL('/api/slug-redirect', req.nextUrl.origin);
    apiUrl.searchParams.set('type', kind);
    apiUrl.searchParams.set('slug', slug);

    try {
      const res = await fetch(apiUrl.toString(), { method: 'GET' });
      if (res.ok) {
        const data: { redirectToSlug?: string | null } = await res.json();
        if (data.redirectToSlug && data.redirectToSlug !== slug) {
          const newSlug = data.redirectToSlug;
          const newPath =
            chapterSlug !== undefined
              ? `/${locale}/${kind}/${newSlug}/${chapterSlug}`
              : `/${locale}/${kind}/${newSlug}`;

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
  matcher: ['/', '/(vi|en)/:path*'],
};
