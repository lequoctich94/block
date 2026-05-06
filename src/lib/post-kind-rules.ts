/** First URL segment after locale must not collide with fixed app routes */

export const RESERVED_KIND_SLUGS = new Set(['admin', 'search', 'about']);

const KIND_SLUG_RE = /^[a-z0-9][a-z0-9-]*$/;

export function normalizeKindSlug(raw: string): string {
  return raw.trim().toLowerCase();
}

export function assertValidKindSlugSyntax(raw: string): string {
  const slug = normalizeKindSlug(raw);
  if (!slug.length || slug.length > 64) {
    throw new Error('Slug must be 1–64 characters');
  }
  if (!KIND_SLUG_RE.test(slug)) {
    throw new Error(
      'Slug may only contain lowercase letters, digits, hyphen; must start with letter or digit',
    );
  }
  if (RESERVED_KIND_SLUGS.has(slug)) {
    throw new Error(`Slug "${slug}" is reserved`);
  }
  return slug;
}
