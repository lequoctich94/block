# Implementation Phases - Chi tiết từng giai đoạn

## Phase 1: Setup & Foundation (Tuần 1)

### 1.1 Project Initialization
**Mục tiêu**: Setup môi trường development hoàn chỉnh

**Tasks**:
1. `npx create-next-app@latest` với TypeScript, App Router
2. Setup Tailwind CSS: `npx shadcn-ui@latest init`
3. Install dependencies:
   - `next-intl` cho i18n
   - `@next/mdx` hoặc `next-mdx-remote` cho MDX
   - `shiki` cho syntax highlighting
   - `prisma` hoặc `drizzle-orm` cho database
   - `next-auth` hoặc `@auth/core` cho authentication
   - `zod` cho validation
   - `react-hook-form` cho forms
4. Setup ESLint + Prettier configs
5. Tạo cấu trúc thư mục theo design
6. Setup `.env.example` với tất cả variables cần thiết

**Deliverables**:
- ✅ Next.js project chạy được
- ✅ Tailwind + Shadcn UI hoạt động
- ✅ TypeScript strict mode
- ✅ Cấu trúc thư mục đầy đủ

### 1.2 Database Setup
**Mục tiêu**: Setup PostgreSQL và tạo schema

**Tasks**:
1. Setup PostgreSQL database (local hoặc cloud)
2. Tạo Prisma schema hoặc Drizzle schema
3. Tạo migration files cho tất cả tables
4. Setup database connection trong `src/lib/db/`
5. Tạo seed script:
   - Admin user mặc định (email: admin@example.com)
   - System translations cơ bản (vi, en)
   - Sample tags

**Deliverables**:
- ✅ Database schema hoàn chỉnh
- ✅ Migrations chạy thành công
- ✅ Seed data có sẵn

### 1.3 Internationalization
**Mục tiêu**: Setup i18n với auto-detect locale

**Tasks**:
1. Setup `next-intl`:
   - Cấu hình middleware cho locale detection
   - Tạo `src/i18n/request.ts`
   - Setup routing structure `[locale]`
2. Tạo translation files:
   - `messages/vi.json`
   - `messages/en.json`
3. Tạo language switcher component
4. Test locale detection:
   - VN locale → Vietnamese
   - Other → English (default)

**Deliverables**:
- ✅ i18n hoạt động
- ✅ Auto-detect locale
- ✅ Language switcher component

## Phase 2: Core Features - Content Management (Tuần 2-3)

### 2.1 Authentication & Authorization
**Mục tiêu**: User authentication với role-based access

**Tasks**:
1. Setup NextAuth.js:
   - Configure providers (Credentials)
   - Setup session strategy
   - Create auth API routes
2. Tạo User service:
   - `createUser()`
   - `authenticateUser()`
   - `getUserById()`
   - `updateUser()`
3. Implement RBAC middleware:
   - `requireAuth()` - check authentication
   - `requireRole(['admin'])` - check role
4. Tạo auth components:
   - Login form
   - Logout button
   - Protected route wrapper
5. Setup password hashing với bcrypt

**Deliverables**:
- ✅ Login/logout hoạt động
- ✅ Protected routes
- ✅ Role-based access control

### 2.2 Post Management (CRUD)
**Mục tiêu**: Admin có thể quản lý posts đa ngôn ngữ

**Tasks**:
1. Tạo Post service:
   - `createPost(data, translations)`
   - `getPostById(id, language)`
   - `getPostBySlug(slug, language)`
   - `updatePost(id, data, translations)`
   - `deletePost(id)`
   - `listPosts(filters, pagination)`
   - `searchPosts(query, language)`
2. Tạo API routes:
   - `POST /api/posts` - Create
   - `GET /api/posts` - List
   - `GET /api/posts/[id]` - Get one
   - `PUT /api/posts/[id]` - Update
   - `DELETE /api/posts/[id]` - Delete
   - `GET /api/posts/search` - Search
3. Tạo Post types:
   - `Post`, `PostTranslation`, `CreatePostInput`, etc.
4. Tạo admin UI:
   - Post list page với table
   - Post editor page:
     - MDX editor với preview
     - Multi-language tabs
     - Tag selector
     - Featured image upload
     - Publish/draft toggle
   - Post detail page (admin view)

**Deliverables**:
- ✅ Full CRUD cho posts
- ✅ Multi-language support
- ✅ Admin dashboard cho posts

### 2.3 Tag Management
**Mục tiêu**: Quản lý tags đa ngôn ngữ

**Tasks**:
1. Tạo Tag service:
   - `createTag(translations)`
   - `getTagById(id, language)`
   - `getTagBySlug(slug, language)`
   - `updateTag(id, translations)`
   - `deleteTag(id)`
   - `listTags(language)`
   - `searchTags(query, language)`
2. Tạo API routes:
   - `POST /api/tags`
   - `GET /api/tags`
   - `PUT /api/tags/[id]`
   - `DELETE /api/tags/[id]`
3. Tạo Tag components:
   - `TagBadge` - hiển thị tag
   - `TagInput` - input với autocomplete
   - `TagSelector` - multi-select cho admin
4. Tạo admin UI:
   - Tag list page
   - Tag editor (create/edit)

**Deliverables**:
- ✅ Full CRUD cho tags
- ✅ Tag components reusable
- ✅ Tag management UI

### 2.4 Comment System
**Mục tiêu**: Comment system với nested comments

**Tasks**:
1. Tạo Comment service:
   - `createComment(data)`
   - `getCommentsByPost(postId)`
   - `getCommentById(id)`
   - `updateComment(id, data)`
   - `deleteComment(id)`
   - `moderateComment(id, status)`
2. Tạo API routes:
   - `POST /api/comments`
   - `GET /api/comments?postId=xxx`
   - `PUT /api/comments/[id]`
   - `DELETE /api/comments/[id]`
   - `POST /api/comments/[id]/moderate`
3. Tạo Comment components:
   - `CommentList` - hiển thị nested comments
   - `CommentItem` - single comment với replies
   - `CommentForm` - form để comment
4. Implement nested comments logic (recursive rendering)
5. Tạo admin UI:
   - Comment moderation page
   - Approve/reject comments

**Deliverables**:
- ✅ Comment system hoàn chỉnh
- ✅ Nested comments
- ✅ Comment moderation

## Phase 3: Content Display & Features (Tuần 4)

### 3.1 MDX Integration
**Mục tiêu**: Render MDX content với syntax highlighting

**Tasks**:
1. Setup MDX:
   - Configure `next.config.js` cho MDX
   - Setup MDX components mapping
2. Tạo custom MDX components:
   - `CodeBlock` với Shiki highlighting
   - `InlineCode`
   - `Heading` với anchor links
   - `Image` với Next.js Image
   - `Link` với proper styling
   - `Table`, `Blockquote`, etc.
3. Tạo `MDXContent` wrapper component
4. Test với sample MDX content

**Deliverables**:
- ✅ MDX rendering hoạt động
- ✅ Syntax highlighting
- ✅ Custom components

### 3.2 Post Display
**Mục tiêu**: Public-facing post pages

**Tasks**:
1. Tạo post detail page:
   - `app/[locale]/posts/[slug]/page.tsx`
   - Fetch post by slug + language
   - Render MDX content
   - Language switcher cho post
   - Related posts
   - Reading time display
   - Share buttons
2. Tạo post list page:
   - `app/[locale]/posts/page.tsx`
   - Pagination
   - Filter by tags
   - Sort options
3. SEO optimization:
   - Dynamic meta tags
   - Open Graph tags
   - Structured data (JSON-LD)
4. Tạo components:
   - `PostCard` - card cho post list
   - `PostDetail` - full post display
   - `RelatedPosts` - related posts sidebar
   - `ShareButtons` - social sharing

**Deliverables**:
- ✅ Public post pages
- ✅ SEO optimized
- ✅ Responsive design

### 3.3 Search & Filter
**Mục tiêu**: Tìm kiếm và filter posts

**Tasks**:
1. Implement full-text search:
   - PostgreSQL `to_tsvector` cho Vietnamese và English
   - Search API endpoint
2. Tạo Search UI:
   - Search bar component
   - Search results page
   - Highlight search terms
3. Tạo Filter UI:
   - Filter by tags
   - Filter by language
   - Sort options (date, popularity)
   - Clear filters

**Deliverables**:
- ✅ Search functionality
- ✅ Filter options
- ✅ Search UI

## Phase 4: User Features & Expansion (Tuần 5)

### 4.1 User Profile
**Mục tiêu**: User profile và settings

**Tasks**:
1. Tạo User profile page:
   - Display user info
   - User's posts (nếu có)
   - User's comments
2. Tạo User settings page:
   - Update profile
   - Change password
   - Avatar upload
   - Language preference
3. Implement avatar upload:
   - Image upload API
   - Image optimization
   - Storage (local hoặc cloud)

**Deliverables**:
- ✅ User profile page
- ✅ Settings page
- ✅ Avatar upload

### 4.2 User-Generated Content (Preparation)
**Mục tiêu**: Chuẩn bị cho forum expansion

**Tasks**:
1. Thiết kế schema cho forum (đã có trong database-schema.md)
2. Tạo draft system:
   - Users có thể tạo draft posts
   - Draft posts chỉ visible bởi author
3. Tạo approval workflow:
   - User submits post for review
   - Admin approves/rejects
   - Notification system (preparation)
4. Tạo reputation system (basic):
   - User points/score
   - Track user activity

**Deliverables**:
- ✅ Draft system
- ✅ Approval workflow
- ✅ Foundation cho forum

### 4.3 Additional Features
**Mục tiêu**: Enhance user experience

**Tasks**:
1. Like/Bookmark:
   - Like posts
   - Bookmark posts
   - Display likes count
2. Reading history:
   - Track viewed posts
   - Display history page
3. Newsletter:
   - Subscribe form
   - Email list management
4. RSS feed:
   - Generate RSS feed
   - `/feed.xml` endpoint

**Deliverables**:
- ✅ Like/Bookmark
- ✅ Reading history
- ✅ RSS feed

## Phase 5: Performance & Optimization (Tuần 6)

### 5.1 Performance
**Mục tiêu**: Optimize performance

**Tasks**:
1. Image optimization:
   - Next.js Image component
   - Lazy loading
   - Responsive images
2. Code splitting:
   - Dynamic imports
   - Route-based splitting
3. Database optimization:
   - Query optimization
   - Add missing indexes
   - Connection pooling
4. Caching:
   - Static page caching
   - API response caching
   - Redis (optional)

**Deliverables**:
- ✅ Optimized performance
- ✅ Fast page loads
- ✅ Efficient queries

### 5.2 SEO
**Mục tiêu**: SEO optimization

**Tasks**:
1. Meta tags:
   - Dynamic meta tags per page
   - Open Graph tags
   - Twitter Cards
2. Structured data:
   - JSON-LD cho posts
   - Breadcrumb schema
   - Article schema
3. Sitemap:
   - Generate `sitemap.xml`
   - Dynamic sitemap per language
4. robots.txt:
   - Proper robots.txt
   - Sitemap reference

**Deliverables**:
- ✅ SEO optimized
- ✅ Sitemap
- ✅ Structured data

### 5.3 Analytics & Monitoring
**Mục tiêu**: Track và monitor

**Tasks**:
1. Analytics:
   - Google Analytics hoặc Plausible
   - Track page views
   - Track user actions
2. Error tracking:
   - Setup Sentry
   - Error logging
   - Performance monitoring
3. Logging:
   - Structured logging
   - Log levels
   - Log rotation

**Deliverables**:
- ✅ Analytics setup
- ✅ Error tracking
- ✅ Logging system

## Testing Strategy

### Unit Tests
- Services (Post, Tag, Comment, User)
- Utilities
- Validation functions

### Integration Tests
- API routes
- Database operations
- Authentication flows

### E2E Tests
- User registration/login
- Post creation (admin)
- Post viewing (public)
- Comment submission
- Search functionality

## Deployment Checklist

- [ ] Environment variables configured
- [ ] Database migrations run
- [ ] Seed data imported
- [ ] Build successful
- [ ] All tests passing
- [ ] Performance tested
- [ ] SEO verified
- [ ] Analytics working
- [ ] Error tracking active
- [ ] Backup strategy in place

