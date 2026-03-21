# Blog Admin CRUD + SEO Redirect - Danh sách công việc
TaskID: blog-admin-crud-seo-redirect

## Nhóm công việc 1: Nền tảng SEO redirect chuẩn
- [x] Thêm bảng Drizzle `post_slug_redirects` để lưu mapping `oldSlug -> newSlug` theo `type`
- [x] Thêm API công khai nội bộ `GET /api/slug-redirect?type&slug` để tra mapping
- [x] Mở rộng `src/middleware.ts` để redirect 308 khi gặp slug cũ (science/fiction + fiction chapter)

## Nhóm công việc 2: Admin quản trị bài viết
- [x] Tạo trang dashboard admin post list `/{locale}/admin/posts`
- [x] Tạo trang tạo bài `/{locale}/admin/posts/new`
- [x] Tạo trang sửa bài `/{locale}/admin/posts/[postId]/edit` (dùng `postId` để tránh gãy route)

## Nhóm công việc 3: Admin API CRUD
- [x] Tạo endpoint admin list/create: `src/app/api/admin/posts`
- [x] Tạo endpoint admin read/update/delete: `src/app/api/admin/posts/[postId]`
- [x] Trong update slug: ghi mapping SEO redirect nếu slug thay đổi
- [x] Với fiction: cập nhật chapters theo hướng xoá/reinsert (tránh upsert phức tạp)

## Nhóm công việc 4: Form MDX + metadata
- [x] Cho phép nhập MDX cho `translation.content` (science + fiction chapter + intro)
- [x] Lưu/hiển thị `title/excerpt/metaTitle/metaDescription/readingTime/difficultyLevel` (science)

## Nhóm công việc 5: Kiểm thử & hoàn thiện
- [x] Thêm menu Admin dropdown trong header để click ra đúng link admin
- [ ] Kiểm tra build/lint (trong giới hạn môi trường)
- [x] Cập nhật `changelog.md` mô tả thay đổi
- [x] Fix lỗi hook call khi tạo post (Header/LanguageSwitcher)

