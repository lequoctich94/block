# Multilingual Blog Platform - Tóm tắt dự án

## Mục tiêu
Xây dựng blog platform đa ngôn ngữ với khả năng mở rộng thành diễn đàn, cho phép giải thích các vấn đề phức tạp bằng ngôn ngữ IT.

## Tech Stack

### Frontend
- **Next.js 14+** (App Router) - Framework chính
- **TypeScript** - Type safety
- **Tailwind CSS + Shadcn UI** - Styling
- **MDX** - Viết bài với code blocks
- **Shiki** - Syntax highlighting
- **next-intl** - Internationalization
- **NextAuth.js** - Authentication

### Backend
- **Next.js API Routes** - Backend API
- **PostgreSQL** - Database
- **Redis** - Cache server
- **Prisma/Drizzle** - ORM
- **bcrypt** - Password hashing

## Tính năng chính

### 1. Đa ngôn ngữ
- ✅ Auto-detect locale (VN → Vietnamese, Other → English)
- ✅ Hệ thống translations (UI messages)
- ✅ Nội dung đa ngôn ngữ (mỗi bài viết có nhiều bản dịch)
- ✅ Language switcher
- ✅ Dễ mở rộng thêm ngôn ngữ mới

### 2. Quản lý nội dung
- ✅ CRUD bài viết (admin)
- ✅ CRUD tags (admin)
- ✅ CRUD comments (users)
- ✅ MDX editor với preview
- ✅ Syntax highlighting
- ✅ Featured images

### 3. Authentication & Authorization
- ✅ User authentication (login/logout)
- ✅ Role-based access (admin, user, guest)
- ✅ Protected routes
- ✅ Session management

### 4. User Features
- ✅ User profiles
- ✅ Comment system (nested comments)
- ✅ Search & filter
- ✅ Reading history (preparation)
- ✅ Like/Bookmark (preparation)

### 5. Mở rộng tương lai
- 🔄 User-generated content (forum posts)
- 🔄 Post approval workflow
- 🔄 Reputation system
- 🔄 Notification system
- 🔄 Forum features

## Database Schema

### Core Tables
- `users` - Tài khoản người dùng
- `posts` - Bài viết (metadata)
- `post_translations` - Nội dung bài viết theo ngôn ngữ
- `tags` - Tags (metadata)
- `tag_translations` - Tên tag theo ngôn ngữ
- `post_tags` - Relationship posts-tags
- `comments` - Comments với nested support
- `system_translations` - UI translations

### Future Tables (Forum)
- `topics` - Forum topics
- `topic_translations` - Topic content đa ngôn ngữ
- `replies` - Forum replies

## Cấu trúc thư mục

```
src/
├── app/
│   ├── [locale]/          # Locale routing
│   │   ├── (public)/      # Public pages
│   │   ├── (admin)/       # Admin dashboard
│   │   └── api/           # API routes
├── components/
│   ├── ui/                # Shadcn components
│   ├── layout/            # Header, Footer
│   ├── posts/             # Post components
│   ├── comments/          # Comment components
│   └── mdx/               # MDX components
├── lib/
│   ├── db/                # Database
│   ├── auth/              # Authentication
│   └── i18n/              # i18n config
└── types/                 # TypeScript types
```

## Timeline ước tính

- **Phase 1**: Setup & Foundation (Tuần 1)
- **Phase 2**: Core Features (Tuần 2-3)
- **Phase 3**: Content Display (Tuần 4)
- **Phase 4**: User Features (Tuần 5)
- **Phase 5**: Performance & Optimization (Tuần 6)

**Tổng thời gian**: ~6 tuần

## Environment Variables cần thiết

```bash
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/blog_db
POSTGRES_USER=blog_user
POSTGRES_PASSWORD=blog_password
POSTGRES_DB=blog_db
POSTGRES_PORT=5432

# Redis Cache
REDIS_URL=redis://:redis_password@localhost:6379
REDIS_PASSWORD=redis_password
REDIS_PORT=6379

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key

# App
NODE_ENV=development
APP_URL=http://localhost:3000
```

## Security Features

- ✅ Input validation (Zod)
- ✅ SQL injection prevention (ORM)
- ✅ XSS prevention (MDX sanitization)
- ✅ CSRF protection
- ✅ Rate limiting
- ✅ Password hashing (bcrypt)
- ✅ Role-based access control

## Next Steps

1. Review và approve kế hoạch
2. Setup project (Phase 1.1)
3. Setup database (Phase 1.2)
4. Implement từng phase theo thứ tự

## Files liên quan

- `todo.md` - Chi tiết tất cả tasks
- `database-schema.md` - Database schema design
- `implementation-phases.md` - Chi tiết từng phase

