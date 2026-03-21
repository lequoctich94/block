# Nhật ký thay đổi
TaskID: admin-light-auth

## Tóm tắt
Thiết lập cơ chế auth nhẹ cho admin bằng cookie session, trang login và dashboard cơ bản, không phụ thuộc NextAuth.

## Chi tiết thay đổi
### Backend Auth
- Thêm module `src/lib/auth/session.ts` để tạo/đọc/hủy admin session bằng cookie ký HMAC với `ADMIN_SESSION_SECRET`.
- Tạo API `POST /api/admin/login` dùng bcrypt để verify mật khẩu admin và set cookie session.
- Tạo API `POST /api/admin/logout` để xóa cookie session.

### Admin UI
- Tạo layout `src/app/[locale]/admin/layout.tsx` check session server-side và redirect về `/[locale]/admin/login` nếu chưa đăng nhập.
- Tạo trang `src/app/[locale]/admin/login/page.tsx` với form login terminal style.
- Tạo trang `src/app/[locale]/admin/page.tsx` làm dashboard cơ bản cho admin.

## Kết quả
- Hoàn thành auth nhẹ cho admin mà không dùng NextAuth, sẵn sàng phát triển tiếp phần quản lý nội dung.


