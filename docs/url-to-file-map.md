# URL → vị trí file code

`{locale}` = `en` hoặc `vi` (theo `src/i18n/routing.ts`, `defaultLocale` hiện là `en`).

---

## Trang (App Router — `page.tsx`)

```
/                                           => src/app/page.tsx
/{locale}                                   => src/app/[locale]/page.tsx
/{locale}/about                             => src/app/[locale]/about/page.tsx
/{locale}/search                            => src/app/[locale]/search/page.tsx
/{locale}/science                           => src/app/[locale]/science/page.tsx
/{locale}/science/{slug}                    => src/app/[locale]/science/[slug]/page.tsx
/{locale}/fiction                           => src/app/[locale]/fiction/page.tsx
/{locale}/fiction/{slug}                    => src/app/[locale]/fiction/[slug]/page.tsx
/{locale}/fiction/{slug}/{chapterSlug}      => src/app/[locale]/fiction/[slug]/[chapterSlug]/page.tsx
/{locale}/admin                             => src/app/[locale]/admin/page.tsx
/{locale}/admin/login                       => src/app/[locale]/admin/login/page.tsx
/{locale}/admin/posts                       => src/app/[locale]/admin/posts/page.tsx
/{locale}/admin/posts/new                   => src/app/[locale]/admin/posts/new/page.tsx
/{locale}/admin/posts/{postId}/edit         => src/app/[locale]/admin/posts/[postId]/edit/page.tsx
/{locale}/admin/content                     => src/app/[locale]/admin/content/page.tsx
```

---

## Layout (khung bọc trang con)

```
(root, ít dùng)                             => src/app/layout.tsx
/{locale}/*                                 => src/app/[locale]/layout.tsx
/{locale}/admin/*                           => src/app/[locale]/admin/layout.tsx
```

---

## API (`route.ts`)

```
/api/posts                                  => src/app/api/posts/route.ts
/api/posts/{slug}                           => src/app/api/posts/[slug]/route.ts
/api/categories                             => src/app/api/categories/route.ts
/api/tags                                   => src/app/api/tags/route.ts
/api/search                                 => src/app/api/search/route.ts
/api/slug-redirect                          => src/app/api/slug-redirect/route.ts
/api/fiction/{slug}/chapters                => src/app/api/fiction/[slug]/chapters/route.ts
/api/fiction/{slug}/chapters/{chapterSlug}  => src/app/api/fiction/[slug]/chapters/[chapterSlug]/route.ts
/api/admin/login                            => src/app/api/admin/login/route.ts
/api/admin/logout                           => src/app/api/admin/logout/route.ts
/api/admin/posts                            => src/app/api/admin/posts/route.ts
/api/admin/posts/{postId}                   => src/app/api/admin/posts/[postId]/route.ts
/api/admin/categories                       => src/app/api/admin/categories/route.ts
/api/admin/categories/{categoryId}          => src/app/api/admin/categories/[categoryId]/route.ts
/api/admin/tags                             => src/app/api/admin/tags/route.ts
/api/admin/tags/{tagId}                     => src/app/api/admin/tags/[tagId]/route.ts
```

---

## Middleware & i18n (ảnh hưởng URL, không phải `page.tsx`)

```
Middleware (locale + redirect slug cũ)       => src/middleware.ts
Cấu hình locale / defaultLocale             => src/i18n/routing.ts
```

---

## Component dùng chung (không map 1-1 URL nhưng hay sửa cùng trang)

```
Header + menu Admin                         => src/components/layout/header.tsx
Đổi ngôn ngữ                                => src/components/layout/language-switcher.tsx
Thẻ bài trên list                           => src/components/posts/post-card.tsx
Nội dung MDX bài                            => src/components/posts/post-content.tsx
Form tìm kiếm / filter                      => src/components/search/search-form.tsx, search-filters.tsx
Điều hướng chapter fiction                  => src/components/fiction/chapter-navigation.tsx
Form admin bài viết                         => src/components/admin/admin-post-form.tsx
Trang admin categories/tags                 => src/components/admin/admin-content-page.tsx
```

---

## CSS theme (màu nền, terminal)

```
Biến màu global                             => src/app/globals.css
Màu Tailwind `background` / `terminal.*`    => tailwind.config.ts
```

---

## Database schema (không phải URL, nhưng gắn với API)

```
Schema Drizzle (export)                     => src/lib/db/schema/index.ts
```
