# Database Schema Design - Multilingual Blog Platform

## Overview
Schema được thiết kế để hỗ trợ đa ngôn ngữ cho cả hệ thống và nội dung, đồng thời dễ mở rộng thành diễn đàn.

## Core Principles
1. **Multi-language support**: Tách translations thành bảng riêng
2. **Scalability**: Dễ thêm ngôn ngữ mới
3. **Extensibility**: Thiết kế sẵn cho forum features
4. **Performance**: Indexes cho các queries thường dùng

## Entity Relationship Diagram

```
users
  ├── posts (1:N)
  └── comments (1:N)

posts
  ├── post_translations (1:N)
  ├── post_tags (N:M) -> tags
  └── comments (1:N)

tags
  ├── tag_translations (1:N)
  └── post_tags (N:M) -> posts

comments
  ├── comments (self-referencing, nested)
  └── users (N:1)

system_translations (standalone)
```

## Detailed Schema

### users
Quản lý tài khoản người dùng với role-based access.

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  avatar_url TEXT,
  role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user', 'guest')),
  locale VARCHAR(10) NOT NULL DEFAULT 'en',
  email_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
```

### posts
Bảng chính chứa metadata của bài viết (không chứa nội dung đa ngôn ngữ).

```sql
CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(255) NOT NULL, -- Base slug, unique per language
  author_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  featured_image_url TEXT,
  view_count INTEGER DEFAULT 0,
  like_count INTEGER DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  published_at TIMESTAMP
);

CREATE INDEX idx_posts_author ON posts(author_id);
CREATE INDEX idx_posts_status ON posts(status);
CREATE INDEX idx_posts_published ON posts(published_at) WHERE status = 'published';
CREATE INDEX idx_posts_slug ON posts(slug);
```

### post_translations
Chứa nội dung bài viết theo từng ngôn ngữ.

```sql
CREATE TABLE post_translations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  language VARCHAR(10) NOT NULL, -- 'vi', 'en', 'ja', etc.
  title VARCHAR(500) NOT NULL,
  content TEXT NOT NULL, -- MDX content
  excerpt TEXT,
  meta_title VARCHAR(255),
  meta_description TEXT,
  reading_time INTEGER, -- minutes
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE(post_id, language)
);

CREATE INDEX idx_post_translations_post ON post_translations(post_id);
CREATE INDEX idx_post_translations_lang ON post_translations(language);
CREATE INDEX idx_post_translations_search ON post_translations USING gin(to_tsvector('english', title || ' ' || content));
```

### tags
Bảng chứa tags (metadata).

```sql
CREATE TABLE tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(255) NOT NULL, -- Base slug, unique per language
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_tags_slug ON tags(slug);
```

### tag_translations
Tên và mô tả tag theo từng ngôn ngữ.

```sql
CREATE TABLE tag_translations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  language VARCHAR(10) NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE(tag_id, language)
);

CREATE INDEX idx_tag_translations_tag ON tag_translations(tag_id);
CREATE INDEX idx_tag_translations_lang ON tag_translations(language);
```

### post_tags
Junction table cho many-to-many relationship giữa posts và tags.

```sql
CREATE TABLE post_tags (
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (post_id, tag_id)
);

CREATE INDEX idx_post_tags_post ON post_tags(post_id);
CREATE INDEX idx_post_tags_tag ON post_tags(tag_id);
```

### comments
Hệ thống comment với support cho nested comments.

```sql
CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL, -- Nullable cho guest comments
  parent_id UUID REFERENCES comments(id) ON DELETE CASCADE, -- Nullable, cho nested comments
  content TEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'spam')),
  like_count INTEGER DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_comments_post ON comments(post_id);
CREATE INDEX idx_comments_user ON comments(user_id);
CREATE INDEX idx_comments_parent ON comments(parent_id);
CREATE INDEX idx_comments_status ON comments(status);
CREATE INDEX idx_comments_created ON comments(created_at);
```

### system_translations
Chứa translations cho UI/system messages.

```sql
CREATE TABLE system_translations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key VARCHAR(255) NOT NULL,
  language VARCHAR(10) NOT NULL,
  value TEXT NOT NULL,
  namespace VARCHAR(100), -- 'common', 'errors', 'validation', etc.
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE(key, language, namespace)
);

CREATE INDEX idx_system_translations_key ON system_translations(key);
CREATE INDEX idx_system_translations_lang ON system_translations(language);
CREATE INDEX idx_system_translations_namespace ON system_translations(namespace);
```

## Future Forum Extensions

### topics (future)
```sql
CREATE TABLE topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(255) NOT NULL,
  author_id UUID NOT NULL REFERENCES users(id),
  status VARCHAR(20) NOT NULL DEFAULT 'open',
  pinned BOOLEAN DEFAULT FALSE,
  locked BOOLEAN DEFAULT FALSE,
  view_count INTEGER DEFAULT 0,
  reply_count INTEGER DEFAULT 0,
  last_reply_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);
```

### topic_translations (future)
```sql
CREATE TABLE topic_translations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id UUID NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  language VARCHAR(10) NOT NULL,
  title VARCHAR(500) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE(topic_id, language)
);
```

### replies (future)
```sql
CREATE TABLE replies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id UUID NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id),
  parent_id UUID REFERENCES replies(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'approved',
  like_count INTEGER DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);
```

## Migration Strategy

1. **Initial Migration**: Tạo tất cả core tables
2. **Seed Data**: 
   - Admin user mặc định
   - System translations cơ bản (vi, en)
   - Sample tags
3. **Indexes**: Tạo indexes sau khi có data để optimize

## Query Examples

### Get post with translations
```sql
SELECT 
  p.*,
  pt.language,
  pt.title,
  pt.content,
  pt.excerpt
FROM posts p
JOIN post_translations pt ON p.id = pt.post_id
WHERE p.status = 'published'
  AND pt.language = 'vi'
ORDER BY p.published_at DESC;
```

### Get posts by tag
```sql
SELECT DISTINCT
  p.*,
  pt.title,
  pt.excerpt
FROM posts p
JOIN post_tags ptg ON p.id = ptg.post_id
JOIN tags t ON ptg.tag_id = t.id
JOIN tag_translations tt ON t.id = tt.tag_id
JOIN post_translations pt ON p.id = pt.post_id
WHERE tt.name = 'Bitcoin'
  AND tt.language = 'vi'
  AND pt.language = 'vi'
  AND p.status = 'published';
```

### Get nested comments
```sql
WITH RECURSIVE comment_tree AS (
  SELECT 
    c.*,
    0 as depth
  FROM comments c
  WHERE c.post_id = $1 
    AND c.parent_id IS NULL
    AND c.status = 'approved'
  
  UNION ALL
  
  SELECT 
    c.*,
    ct.depth + 1
  FROM comments c
  JOIN comment_tree ct ON c.parent_id = ct.id
  WHERE c.status = 'approved'
)
SELECT * FROM comment_tree
ORDER BY depth, created_at;
```

