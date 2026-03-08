# Block Khoa Hoc - Blog Cá Nhân Khoa Học & Truyện Viễn Tưởng

## 📋 Tổng quan dự án

**Block Khoa Hoc** là một blog cá nhân đa ngôn ngữ (Tiếng Việt/English) tập trung vào:
- **Giải thích khoa học**: Các bài viết giải thích các vấn đề khoa học phức tạp bằng ngôn ngữ IT và công nghệ
- **Truyện viễn tưởng**: Nơi đăng tải các tác phẩm truyện viễn tưởng của tác giả
- **Giao diện công nghệ**: UI/UX lấy cảm hứng từ terminal, code editor, và các yếu tố số hóa

## 🎯 Mục tiêu

1. Tạo nền tảng blog cá nhân chuyên nghiệp, dễ quản lý
2. Hỗ trợ đa ngôn ngữ (Vi/En) cho cả nội dung và giao diện
3. Phân loại rõ ràng giữa bài viết khoa học và truyện viễn tưởng
4. Giao diện độc đáo, phản ánh đúng tinh thần công nghệ thông tin
5. Tối ưu SEO và performance
6. Responsive design, tối ưu cho mobile và desktop

## 🎨 Giao diện & Theme

### Design Concept
- **Terminal/CLI Aesthetic**: Màu nền tối (dark theme), text màu xanh lá/xanh dương như terminal
- **Code Editor Style**: Syntax highlighting, line numbers, code blocks nổi bật
- **Digital/Matrix Elements**: 
  - Typography: Monospace fonts cho code, headings
  - Icons: Tech icons (Terminal, Code, Database, Server, etc.)
  - Animations: Subtle glitch effects, typing animations
- **Color Palette**:
  - Background: Dark (#0a0a0a, #1a1a1a)
  - Primary: Cyan/Green (#00ff88, #00d4ff)
  - Accent: Purple/Blue (#8b5cf6, #3b82f6)
  - Text: Light gray (#e5e7eb, #f3f4f6)
  - Code: Syntax highlighting colors

### UI Components
- **Header**: Terminal-style navigation với command prompt aesthetic
- **Post Cards**: Card design với border glow effect, code-like metadata
- **Reading View**: Full-width với syntax-highlighted code blocks, terminal-style sidebars
- **Typography**: 
  - Headings: Bold, monospace-inspired
  - Body: Clean, readable sans-serif
  - Code: Monospace với syntax highlighting

## 📚 Cấu trúc nội dung

### 1. Bài viết khoa học (Science Posts)
- **Mục đích**: Giải thích các khái niệm khoa học bằng ngôn ngữ IT
- **Format**: 
  - Markdown/MDX với code examples
  - Diagrams, charts, visualizations
  - Code snippets minh họa
- **Categories**:
  - Physics & Computing
  - Mathematics & Algorithms
  - Biology & Data Science
  - Chemistry & Programming
  - Astronomy & Technology
- **Features**:
  - Reading time estimate
  - Difficulty level (Beginner/Intermediate/Advanced)
  - Related posts suggestions
  - Code playground (nếu cần)

### 2. Truyện viễn tưởng (Science Fiction Stories)
- **Mục đích**: Đăng tải các tác phẩm truyện viễn tưởng
- **Format**:
  - Long-form content
  - Chapter-based structure
  - Reading progress tracking
- **Categories**:
  - Hard Sci-Fi
  - Cyberpunk
  - Space Opera
  - AI & Future Tech
- **Features**:
  - Chapter navigation
  - Reading progress indicator
  - Bookmark/Favorite
  - Estimated reading time

### 3. Trang chủ (Homepage)
- Hero section với terminal-style welcome message
- Latest posts (khoa học + truyện)
- Featured content
- Quick stats (số bài viết, số chương truyện)
- Category navigation

## 🛠️ Tính năng chính

### Core Features
1. **Content Management**
   - CRUD bài viết khoa học
   - CRUD truyện viễn tưởng (chapter-based)
   - Rich text editor với MDX support
   - Image upload và management
   - Draft/Published status
   - Scheduled publishing

2. **Content Display**
   - Responsive post reading view
   - Syntax highlighting cho code blocks
   - Table of contents (auto-generated)
   - Reading progress indicator
   - Related posts suggestions
   - Social sharing buttons

3. **Navigation & Discovery**
   - Category/Tag filtering
   - Search functionality (full-text search)
   - Archive by date
   - Archive by category
   - Tag cloud

4. **Internationalization**
   - Multi-language support (Vi/En)
   - Language switcher
   - Separate content per language
   - Auto-detect user locale

5. **SEO & Performance**
   - Meta tags optimization
   - Open Graph tags
   - Sitemap generation
   - RSS feed
   - Image optimization
   - Lazy loading
   - Static generation cho posts

### Advanced Features (Future)
- Comment system
- Newsletter subscription
- Reading analytics
- User bookmarks
- Reading history
- Dark/Light theme toggle
- Print-friendly view

## 🗄️ Database Schema

### Core Tables

#### `users`
- `id` (uuid, PK)
- `username` (string, unique)
- `email` (string, unique)
- `password_hash` (string)
- `role` (enum: admin, author, guest)
- `avatar_url` (string, nullable)
- `bio` (text, nullable)
- `created_at` (timestamp)
- `updated_at` (timestamp)

#### `posts`
- `id` (uuid, PK)
- `slug` (string, unique)
- `type` (enum: science, fiction)
- `status` (enum: draft, published, archived)
- `author_id` (uuid, FK -> users.id)
- `featured_image_url` (string, nullable)
- `published_at` (timestamp, nullable)
- `created_at` (timestamp)
- `updated_at` (timestamp)

#### `post_translations`
- `id` (uuid, PK)
- `post_id` (uuid, FK -> posts.id)
- `language` (enum: vi, en)
- `title` (string)
- `excerpt` (text, nullable)
- `content` (text) - MDX content
- `meta_title` (string, nullable)
- `meta_description` (text, nullable)
- `reading_time` (integer, nullable) - minutes
- `difficulty_level` (enum: beginner, intermediate, advanced, nullable) - chỉ cho science posts
- `created_at` (timestamp)
- `updated_at` (timestamp)
- UNIQUE(post_id, language)

#### `categories`
- `id` (uuid, PK)
- `slug` (string, unique)
- `type` (enum: science, fiction)
- `created_at` (timestamp)
- `updated_at` (timestamp)

#### `category_translations`
- `id` (uuid, PK)
- `category_id` (uuid, FK -> categories.id)
- `language` (enum: vi, en)
- `name` (string)
- `description` (text, nullable)
- UNIQUE(category_id, language)

#### `tags`
- `id` (uuid, PK)
- `slug` (string, unique)
- `created_at` (timestamp)

#### `tag_translations`
- `id` (uuid, PK)
- `tag_id` (uuid, FK -> tags.id)
- `language` (enum: vi, en)
- `name` (string)
- UNIQUE(tag_id, language)

#### `post_categories`
- `post_id` (uuid, FK -> posts.id)
- `category_id` (uuid, FK -> categories.id)
- PRIMARY KEY (post_id, category_id)

#### `post_tags`
- `post_id` (uuid, FK -> posts.id)
- `tag_id` (uuid, FK -> tags.id)
- PRIMARY KEY (post_id, tag_id)

#### `fiction_chapters` (cho truyện viễn tưởng)
- `id` (uuid, PK)
- `post_id` (uuid, FK -> posts.id)
- `chapter_number` (integer)
- `slug` (string)
- `created_at` (timestamp)
- `updated_at` (timestamp)
- UNIQUE(post_id, chapter_number)

#### `fiction_chapter_translations`
- `id` (uuid, PK)
- `chapter_id` (uuid, FK -> fiction_chapters.id)
- `language` (enum: vi, en)
- `title` (string)
- `content` (text) - MDX content
- `created_at` (timestamp)
- `updated_at` (timestamp)
- UNIQUE(chapter_id, language)

## 🏗️ Tech Stack

### Frontend
- **Next.js 14+** (App Router) - Framework chính
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Shadcn UI** - UI components (customized với tech theme)
- **MDX** - Rich content với code blocks
- **Shiki** - Syntax highlighting
- **next-intl** - Internationalization
- **Framer Motion** - Animations (optional)
- **React Markdown** - Markdown rendering

### Backend
- **Next.js API Routes** - Backend API
- **PostgreSQL** - Database
- **Redis** - Cache (optional, cho performance)
- **Prisma** hoặc **Drizzle ORM** - Database ORM
- **NextAuth.js** - Authentication (nếu cần admin)
- **Zod** - Schema validation

### Content & Media
- **MDX** - Content format
- **Next.js Image** - Image optimization
- **Cloudinary** hoặc **AWS S3** (optional) - Image hosting

### Development Tools
- **ESLint** - Linting
- **Prettier** - Code formatting
- **TypeScript** - Type checking
- **Docker** - Database containerization

## 📁 Cấu trúc thư mục

```
src/
├── app/
│   ├── [locale]/
│   │   ├── layout.tsx              # Locale layout
│   │   ├── page.tsx                 # Homepage
│   │   ├── science/
│   │   │   ├── page.tsx             # Science posts list
│   │   │   └── [slug]/
│   │   │       └── page.tsx         # Science post detail
│   │   ├── fiction/
│   │   │   ├── page.tsx             # Fiction stories list
│   │   │   └── [slug]/
│   │   │       ├── page.tsx         # Fiction story detail
│   │   │       └── [chapter]/
│   │   │           └── page.tsx     # Chapter detail
│   │   ├── categories/
│   │   │   └── [slug]/
│   │   │       └── page.tsx         # Category page
│   │   ├── tags/
│   │   │   └── [slug]/
│   │   │       └── page.tsx         # Tag page
│   │   ├── search/
│   │   │   └── page.tsx             # Search page
│   │   ├── archive/
│   │   │   └── page.tsx             # Archive page
│   │   └── api/                     # API routes
│   │       ├── posts/
│   │       ├── categories/
│   │       └── search/
│   ├── globals.css                  # Global styles với tech theme
│   └── layout.tsx                   # Root layout
├── components/
│   ├── ui/                          # Shadcn UI components (customized)
│   ├── layout/
│   │   ├── header.tsx               # Terminal-style header
│   │   ├── footer.tsx                # Footer
│   │   └── language-switcher.tsx    # Language switcher
│   ├── posts/
│   │   ├── post-card.tsx            # Post card component
│   │   ├── post-content.tsx         # Post content renderer
│   │   ├── table-of-contents.tsx    # TOC component
│   │   └── reading-progress.tsx     # Reading progress bar
│   ├── fiction/
│   │   ├── story-card.tsx           # Story card
│   │   ├── chapter-navigation.tsx   # Chapter nav
│   │   └── reading-progress.tsx     # Reading progress
│   └── mdx/
│       ├── code-block.tsx           # Custom code block
│       └── mdx-components.tsx      # MDX custom components
├── lib/
│   ├── db/                          # Database utilities
│   │   ├── client.ts                # DB client
│   │   └── queries/                 # Database queries
│   ├── mdx/                         # MDX utilities
│   ├── cache/                       # Cache utilities (Redis)
│   └── utils.ts                     # General utilities
├── types/
│   ├── post.ts                      # Post types
│   ├── fiction.ts                   # Fiction types
│   └── index.ts                     # Common types
└── styles/
    └── tech-theme.css               # Tech theme custom styles
```

## 🎯 API Design

### Public APIs

#### GET `/api/posts`
- Query params: `type`, `category`, `tag`, `language`, `page`, `limit`
- Returns: List of posts with pagination

#### GET `/api/posts/[slug]`
- Query params: `language`
- Returns: Single post with translations

#### GET `/api/fiction/[slug]`
- Query params: `language`
- Returns: Fiction story with chapters

#### GET `/api/fiction/[slug]/[chapter]`
- Query params: `language`
- Returns: Single chapter content

#### GET `/api/categories`
- Query params: `type`, `language`
- Returns: List of categories

#### GET `/api/tags`
- Query params: `language`
- Returns: List of tags

#### GET `/api/search`
- Query params: `q`, `type`, `language`, `page`, `limit`
- Returns: Search results

### Admin APIs (Protected)

#### POST `/api/admin/posts`
- Body: Post data
- Creates new post

#### PUT `/api/admin/posts/[id]`
- Body: Updated post data
- Updates post

#### DELETE `/api/admin/posts/[id]`
- Deletes post

## 📅 Development Timeline

### Phase 1: Foundation & Setup (Tuần 1-2)
- [ ] Setup database schema và migrations
- [ ] Setup Prisma/Drizzle ORM
- [ ] Tạo admin authentication (nếu cần)
- [ ] Setup MDX và syntax highlighting
- [ ] Tạo base UI components với tech theme

### Phase 2: Content Management (Tuần 3-4)
- [ ] Admin dashboard cho posts
- [ ] Rich text editor với MDX
- [ ] Image upload functionality
- [ ] CRUD APIs cho posts
- [ ] Category và Tag management

### Phase 3: Public Pages (Tuần 5-6)
- [ ] Homepage design và implementation
- [ ] Post list pages (science/fiction)
- [ ] Post detail pages với reading view
- [ ] Chapter navigation cho fiction
- [ ] Category và Tag pages
- [ ] Search functionality

### Phase 4: Polish & Optimization (Tuần 7-8)
- [ ] SEO optimization
- [ ] Performance optimization
- [ ] Responsive design refinement
- [ ] Error handling và loading states
- [ ] Testing và bug fixes

## 🔐 Security & Performance

### Security
- Input validation với Zod
- SQL injection prevention (ORM)
- XSS prevention (MDX sanitization)
- CSRF protection
- Rate limiting cho APIs
- Secure authentication (nếu có admin)

### Performance
- Static generation cho posts
- Image optimization
- Code splitting
- Lazy loading
- Redis caching (optional)
- Database query optimization

## 📝 Content Guidelines

### Science Posts
- Clear structure: Introduction → Explanation → Examples → Conclusion
- Use code examples để minh họa concepts
- Include diagrams/charts khi cần
- Provide real-world applications
- Difficulty level phù hợp

### Fiction Stories
- Consistent chapter structure
- Clear narrative flow
- Proper formatting cho dialogue
- Chapter titles descriptive
- Reading time estimates

## 🌐 SEO Strategy

- Semantic HTML structure
- Meta tags cho mỗi post
- Open Graph tags
- Structured data (JSON-LD)
- Sitemap.xml
- RSS feed
- Internal linking
- Alt text cho images

## 📱 Responsive Design

- Mobile-first approach
- Breakpoints: mobile (320px+), tablet (768px+), desktop (1024px+)
- Touch-friendly navigation
- Optimized images cho mobile
- Readable font sizes

## 🚀 Deployment

### Recommended Platforms
- **Vercel** (recommended cho Next.js)
- **Netlify**
- **AWS Amplify**
- **Self-hosted** với Docker

### Environment Variables
```bash
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/blog_db

# NextAuth (nếu có)
NEXTAUTH_URL=https://yourdomain.com
NEXTAUTH_SECRET=your-secret-key

# App
NODE_ENV=production
APP_URL=https://yourdomain.com

# Optional: Image hosting
CLOUDINARY_URL=your-cloudinary-url
```

## 📊 Success Metrics

- Page load time < 2s
- Lighthouse score > 90
- Mobile-friendly
- SEO score > 90
- Zero critical bugs
- Smooth user experience

---

**Version**: 1.0  
**Last Updated**: 2024  
**Status**: Planning Phase
