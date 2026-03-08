# Multilingual Blog Platform - Kế hoạch chi tiết
TaskID: multilingual-blog-platform

## Tổng quan dự án
Xây dựng blog platform đa ngôn ngữ với khả năng mở rộng thành diễn đàn, cho phép giải thích các vấn đề phức tạp bằng ngôn ngữ IT.

## Phase 1: Setup & Foundation

### 1.1 Project Initialization
- [ ] Khởi tạo Next.js 14+ project với App Router
- [ ] Setup TypeScript configuration
- [ ] Setup Tailwind CSS + Shadcn UI
- [ ] Setup ESLint + Prettier
- [ ] Setup Git repository và .gitignore
- [ ] Tạo cấu trúc thư mục theo chuẩn

### 1.2 Database & Cache Setup
- [ ] Setup Docker Compose với PostgreSQL và Redis
- [ ] Tạo .env.example với đầy đủ variables
- [ ] Thiết kế database schema (xem chi tiết bên dưới)
- [ ] Tạo migration files
- [ ] Setup database connection (Prisma/Drizzle ORM)
- [ ] Setup Redis client và cache utilities
- [ ] Tạo seed data cho testing

### 1.3 Internationalization (i18n)
- [ ] Setup next-intl hoặc next-i18next
- [ ] Cấu hình auto-detect locale (VN/EN)
- [ ] Tạo translation files cho hệ thống (vi, en)
- [ ] Setup locale routing (/vi, /en)
- [ ] Tạo language switcher component

## Phase 2: Core Features - Content Management

### 2.1 Authentication & Authorization
- [ ] Setup NextAuth.js hoặc Auth.js
- [ ] Tạo User model với roles (admin, user, guest)
- [ ] Implement login/logout
- [ ] Implement role-based access control (RBAC)
- [ ] Tạo middleware cho protected routes
- [ ] Setup session management

### 2.2 Post Management (CRUD)
- [ ] Tạo Post model với multi-language support
- [ ] API: Create post (admin only)
- [ ] API: Read post (public với language detection)
- [ ] API: Update post (admin only)
- [ ] API: Delete post (admin only)
- [ ] API: List posts với pagination
- [ ] API: Search posts
- [ ] Frontend: Admin dashboard để quản lý posts
- [ ] Frontend: Post editor với MDX support
- [ ] Frontend: Post preview

### 2.3 Tag Management
- [ ] Tạo Tag model với multi-language support
- [ ] API: CRUD tags (admin only)
- [ ] API: Get tags by language
- [ ] Frontend: Tag management UI
- [ ] Frontend: Tag input component với autocomplete
- [ ] Implement post-tag relationship (many-to-many)

### 2.4 Comment System
- [ ] Tạo Comment model
- [ ] API: Create comment (authenticated users)
- [ ] API: Read comments (public)
- [ ] API: Update comment (owner/admin)
- [ ] API: Delete comment (owner/admin)
- [ ] API: Reply to comment (nested comments)
- [ ] Frontend: Comment display component
- [ ] Frontend: Comment form component
- [ ] Implement comment moderation (admin)

## Phase 3: Content Display & Features

### 3.1 MDX Integration
- [ ] Setup MDX với next-mdx-remote hoặc @next/mdx
- [ ] Configure MDX components (code blocks, headings, etc.)
- [ ] Setup syntax highlighting (Shiki/Prism)
- [ ] Tạo custom MDX components
- [ ] Support for inline code và code blocks
- [ ] Support for images, links, tables

### 3.2 Post Display
- [ ] Frontend: Post detail page với language switching
- [ ] Frontend: Post list page với filters
- [ ] Frontend: Related posts component
- [ ] Frontend: Reading time calculation
- [ ] Frontend: Share buttons
- [ ] SEO optimization (meta tags, Open Graph)
- [ ] Sitemap generation

### 3.3 Search & Filter
- [ ] Implement full-text search (PostgreSQL)
- [ ] Frontend: Search bar component
- [ ] Frontend: Filter by tags
- [ ] Frontend: Filter by language
- [ ] Frontend: Sort options (date, popularity, etc.)

## Phase 4: User Features & Expansion

### 4.1 User Profile
- [ ] Tạo User profile page
- [ ] User settings page
- [ ] Avatar upload
- [ ] User bio/description

### 4.2 User-Generated Content (Future Forum)
- [ ] Thiết kế schema cho forum expansion
- [ ] User post creation (draft/publish workflow)
- [ ] Post approval system (admin moderation)
- [ ] User reputation/points system (preparation)
- [ ] Notification system (preparation)

### 4.3 Additional Features
- [ ] Like/Bookmark posts
- [ ] Reading history
- [ ] Newsletter subscription
- [ ] RSS feed generation

## Phase 5: Performance & Optimization

### 5.1 Performance
- [ ] Image optimization (Next.js Image)
- [ ] Code splitting
- [ ] Lazy loading components
- [ ] Database query optimization
- [ ] Redis caching implementation:
  - [ ] Cache post details
  - [ ] Cache post lists
  - [ ] Cache tags
  - [ ] Cache search results
  - [ ] Cache invalidation strategy
  - [ ] Cache warming scripts

### 5.2 SEO
- [ ] Meta tags optimization
- [ ] Structured data (JSON-LD)
- [ ] Sitemap.xml
- [ ] robots.txt
- [ ] Open Graph tags

### 5.3 Analytics & Monitoring
- [ ] Setup analytics (Google Analytics hoặc Plausible)
- [ ] Error tracking (Sentry)
- [ ] Performance monitoring

## Database Schema Design

### Tables

#### users
- id (uuid, PK)
- email (string, unique)
- password_hash (string)
- name (string)
- avatar_url (string, nullable)
- role (enum: admin, user, guest)
- locale (string, default: 'en')
- created_at (timestamp)
- updated_at (timestamp)

#### posts
- id (uuid, PK)
- slug (string, unique per language)
- author_id (uuid, FK -> users.id)
- status (enum: draft, published, archived)
- featured_image_url (string, nullable)
- created_at (timestamp)
- updated_at (timestamp)
- published_at (timestamp, nullable)

#### post_translations
- id (uuid, PK)
- post_id (uuid, FK -> posts.id)
- language (string: 'vi', 'en', etc.)
- title (string)
- content (text, MDX)
- excerpt (text, nullable)
- meta_title (string, nullable)
- meta_description (text, nullable)
- reading_time (integer, minutes)
- created_at (timestamp)
- updated_at (timestamp)
- UNIQUE(post_id, language)

#### tags
- id (uuid, PK)
- slug (string, unique per language)
- created_at (timestamp)
- updated_at (timestamp)

#### tag_translations
- id (uuid, PK)
- tag_id (uuid, FK -> tags.id)
- language (string)
- name (string)
- description (text, nullable)
- created_at (timestamp)
- updated_at (timestamp)
- UNIQUE(tag_id, language)

#### post_tags
- post_id (uuid, FK -> posts.id)
- tag_id (uuid, FK -> tags.id)
- PRIMARY KEY (post_id, tag_id)

#### comments
- id (uuid, PK)
- post_id (uuid, FK -> posts.id)
- user_id (uuid, FK -> users.id, nullable - cho guest comments)
- parent_id (uuid, FK -> comments.id, nullable - cho nested comments)
- content (text)
- status (enum: pending, approved, rejected)
- created_at (timestamp)
- updated_at (timestamp)

#### system_translations
- id (uuid, PK)
- key (string)
- language (string)
- value (text)
- namespace (string, nullable)
- created_at (timestamp)
- updated_at (timestamp)
- UNIQUE(key, language, namespace)

## Tech Stack Details

### Frontend
- Next.js 14+ (App Router)
- TypeScript
- Tailwind CSS
- Shadcn UI
- MDX (@next/mdx hoặc next-mdx-remote)
- Shiki (syntax highlighting)
- next-intl (i18n)
- NextAuth.js / Auth.js (authentication)
- React Hook Form (form handling)
- Zod (validation)

### Backend
- Next.js API Routes
- PostgreSQL
- Prisma hoặc Drizzle ORM
- bcrypt (password hashing)
- JWT (session tokens)

### Development Tools
- ESLint
- Prettier
- Husky (git hooks)
- TypeScript strict mode

## Cấu trúc thư mục đề xuất

```
block-khoahoc/
├── src/
│   ├── app/
│   │   ├── [locale]/
│   │   │   ├── (public)/
│   │   │   │   ├── page.tsx          # Homepage
│   │   │   │   ├── posts/
│   │   │   │   │   ├── page.tsx      # Post list
│   │   │   │   │   └── [slug]/
│   │   │   │   │       └── page.tsx  # Post detail
│   │   │   │   └── search/
│   │   │   │       └── page.tsx
│   │   │   ├── (admin)/
│   │   │   │   ├── dashboard/
│   │   │   │   │   ├── posts/
│   │   │   │   │   │   ├── page.tsx
│   │   │   │   │   │   ├── new/
│   │   │   │   │   │   │   └── page.tsx
│   │   │   │   │   │   └── [id]/
│   │   │   │   │   │       └── page.tsx
│   │   │   │   │   ├── tags/
│   │   │   │   │   │   └── page.tsx
│   │   │   │   │   └── comments/
│   │   │   │   │       └── page.tsx
│   │   │   │   └── layout.tsx
│   │   │   ├── api/
│   │   │   │   ├── auth/
│   │   │   │   ├── posts/
│   │   │   │   ├── tags/
│   │   │   │   ├── comments/
│   │   │   │   └── translations/
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/                    # Shadcn components
│   │   ├── layout/
│   │   │   ├── header.tsx
│   │   │   ├── footer.tsx
│   │   │   └── language-switcher.tsx
│   │   ├── posts/
│   │   │   ├── post-card.tsx
│   │   │   ├── post-detail.tsx
│   │   │   ├── post-editor.tsx
│   │   │   └── post-list.tsx
│   │   ├── comments/
│   │   │   ├── comment-list.tsx
│   │   │   ├── comment-item.tsx
│   │   │   └── comment-form.tsx
│   │   ├── tags/
│   │   │   ├── tag-badge.tsx
│   │   │   └── tag-input.tsx
│   │   └── mdx/
│   │       ├── code-block.tsx
│   │       └── custom-components.tsx
│   ├── lib/
│   │   ├── db/
│   │   │   └── index.ts           # Database connection
│   │   ├── auth/
│   │   │   └── config.ts          # Auth configuration
│   │   ├── i18n/
│   │   │   └── config.ts          # i18n configuration
│   │   └── utils/
│   │       ├── mdx.ts
│   │       └── validation.ts
│   ├── types/
│   │   ├── post.ts
│   │   ├── tag.ts
│   │   ├── comment.ts
│   │   ├── user.ts
│   │   └── api.ts
│   └── config/
│       ├── site.ts
│       └── constants.ts
├── prisma/ hoặc drizzle/
│   ├── schema.ts
│   └── migrations/
├── public/
│   ├── images/
│   └── locales/                   # Translation files nếu dùng JSON
├── .env.example
├── .gitignore
├── next.config.js
├── tailwind.config.js
├── tsconfig.json
└── package.json
```

## Environment Variables

```bash
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/blog_db

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key

# App
NODE_ENV=development
APP_URL=http://localhost:3000

# Optional: Redis (for caching)
REDIS_URL=redis://localhost:6379
```

## Security Considerations

- [ ] Input validation cho tất cả API endpoints
- [ ] SQL injection prevention (ORM)
- [ ] XSS prevention (sanitize MDX content)
- [ ] CSRF protection
- [ ] Rate limiting cho API
- [ ] Password hashing với bcrypt
- [ ] Secure session management
- [ ] Role-based access control

## Testing Strategy

- [ ] Unit tests cho services
- [ ] Integration tests cho API routes
- [ ] E2E tests cho critical flows
- [ ] Test coverage > 70%

## Deployment Considerations

- [ ] Docker setup (optional)
- [ ] Environment variables management
- [ ] Database migration strategy
- [ ] Backup strategy
- [ ] Monitoring và logging

