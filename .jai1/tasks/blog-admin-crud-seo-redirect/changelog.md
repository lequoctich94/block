# Nhật ký thay đổi
TaskID: blog-admin-crud-seo-redirect

## Tóm tắt
Đã triển khai nền tảng admin CRUD cho blog (science + fiction có chapters) và cơ chế SEO redirect chuẩn theo slug history (middleware redirect 308).

## Chi tiết thay đổi
### Nhóm thay đổi 1: Khởi tạo
- Thêm bảng Drizzle `post_slug_redirects` để lưu mapping `oldSlug -> newSlug` theo `postType`.
- Thêm API nội bộ `GET /api/slug-redirect?type&slug` để tra cứu mapping.
- Mở rộng `src/middleware.ts` để redirect 308 sang URL canonical khi gặp slug cũ (bao gồm cả fiction chapter).

### Nhóm thay đổi 2: Chức năng admin blog
- Tạo trang admin: `/{locale}/admin/posts`, `/{locale}/admin/posts/new`, `/{locale}/admin/posts/[postId]/edit`.
- Tạo form client `AdminPostForm` cho nhập/hiệu chỉnh MDX `translation.content`, meta fields và các chapter fiction (thêm/xoá chapter).
- Tạo API admin:
  - `POST /api/admin/posts` (create)
  - `PUT /api/admin/posts/[postId]` (update: cập nhật post, translations, relationships; fiction: xoá/reinsert chapters; slug change: ghi redirect mapping)
  - `DELETE /api/admin/posts/[postId]` (delete)
  - `GET /api/admin/posts` và `GET /api/admin/posts/[postId]` (read cho màn quản trị).

### Nhóm thay đổi 3: Fix search cho category/tag
- Sửa `src/app/api/search/route.ts` để filter category/tag theo `categories.slug` và `tags.slug` đúng dữ liệu mà UI search đang gửi.

## Kết quả
- Có thể đăng nhập admin và quản trị bài science + truyện fiction có chapters thông qua các trang admin mới.
- Khi sửa slug trong admin, người dùng/SEO truy cập URL slug cũ sẽ được redirect 308 về slug mới.

### UI
- Thêm dropdown menu `Admin` trong header để bấm trực tiếp tới các trang admin/posts đã tạo.

### Fix lỗi tạo post
- Tránh phụ thuộc hook `next-intl`/`next/navigation` trong `Header` và `LanguageSwitcher` để loại bỏ lỗi `useContext` null khi tạo post.

