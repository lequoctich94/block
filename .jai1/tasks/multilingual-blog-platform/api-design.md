# API Design - Multilingual Blog Platform

## API Structure

Tất cả API routes nằm trong `app/api/` với structure:
- Public APIs: Không cần authentication
- Protected APIs: Cần authentication
- Admin APIs: Cần admin role

## Authentication

### POST /api/auth/login
Đăng nhập user.

**Request**:
```typescript
{
  email: string;
  password: string;
}
```

**Response** (200):
```typescript
{
  user: {
    id: string;
    email: string;
    name: string;
    role: 'admin' | 'user' | 'guest';
  };
  session: {
    token: string;
    expiresAt: Date;
  };
}
```

**Errors**:
- 401: Invalid credentials
- 400: Validation error

### POST /api/auth/logout
Đăng xuất user.

**Response** (200):
```typescript
{
  success: boolean;
}
```

### GET /api/auth/me
Lấy thông tin user hiện tại.

**Response** (200):
```typescript
{
  user: {
    id: string;
    email: string;
    name: string;
    role: 'admin' | 'user' | 'guest';
    avatarUrl?: string;
  };
}
```

**Errors**:
- 401: Not authenticated

## Posts API

### GET /api/posts
Lấy danh sách posts (public).

**Query Parameters**:
- `page?: number` - Page number (default: 1)
- `limit?: number` - Items per page (default: 10)
- `language?: string` - Language code (default: auto-detect)
- `tag?: string` - Filter by tag slug
- `search?: string` - Search query
- `sort?: 'newest' | 'oldest' | 'popular'` - Sort order (default: 'newest')
- `status?: 'published' | 'draft' | 'archived'` - Filter by status (admin only, default: 'published')

**Response** (200):
```typescript
{
  posts: Array<{
    id: string;
    slug: string;
    title: string;
    excerpt?: string;
    featuredImageUrl?: string;
    author: {
      id: string;
      name: string;
      avatarUrl?: string;
    };
    tags: Array<{
      id: string;
      slug: string;
      name: string;
    }>;
    publishedAt?: Date;
    readingTime: number;
    viewCount: number;
    likeCount: number;
  }>;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
```

### GET /api/posts/[id]
Lấy chi tiết một post (public).

**Query Parameters**:
- `language?: string` - Language code (default: auto-detect)

**Response** (200):
```typescript
{
  post: {
    id: string;
    slug: string;
    title: string;
    content: string; // MDX content
    excerpt?: string;
    featuredImageUrl?: string;
    metaTitle?: string;
    metaDescription?: string;
    author: {
      id: string;
      name: string;
      avatarUrl?: string;
    };
    tags: Array<{
      id: string;
      slug: string;
      name: string;
    }>;
    publishedAt?: Date;
    readingTime: number;
    viewCount: number;
    likeCount: number;
    availableLanguages: string[]; // ['vi', 'en']
  };
}
```

**Errors**:
- 404: Post not found
- 400: Invalid language

### GET /api/posts/[slug]
Lấy post by slug (public).

**Query Parameters**: Same as `/api/posts/[id]`

**Response**: Same as `/api/posts/[id]`

### POST /api/posts
Tạo post mới (admin only).

**Request**:
```typescript
{
  slug: string;
  status: 'draft' | 'published' | 'archived';
  featuredImageUrl?: string;
  translations: Array<{
    language: string;
    title: string;
    content: string; // MDX
    excerpt?: string;
    metaTitle?: string;
    metaDescription?: string;
  }>;
  tagIds: string[];
}
```

**Response** (201):
```typescript
{
  post: {
    id: string;
    slug: string;
    status: string;
    // ... other fields
  };
}
```

**Errors**:
- 401: Not authenticated
- 403: Not admin
- 400: Validation error
- 409: Slug already exists

### PUT /api/posts/[id]
Cập nhật post (admin only).

**Request**: Same as POST /api/posts

**Response** (200): Same as POST /api/posts

**Errors**: Same as POST /api/posts

### DELETE /api/posts/[id]
Xóa post (admin only).

**Response** (200):
```typescript
{
  success: boolean;
}
```

**Errors**:
- 401: Not authenticated
- 403: Not admin
- 404: Post not found

### GET /api/posts/search
Tìm kiếm posts (public).

**Query Parameters**:
- `q: string` - Search query
- `language?: string` - Language code
- `page?: number`
- `limit?: number`

**Response**: Same as GET /api/posts

## Tags API

### GET /api/tags
Lấy danh sách tags (public).

**Query Parameters**:
- `language?: string` - Language code (default: auto-detect)
- `search?: string` - Search query

**Response** (200):
```typescript
{
  tags: Array<{
    id: string;
    slug: string;
    name: string;
    description?: string;
    postCount: number;
  }>;
}
```

### GET /api/tags/[id]
Lấy chi tiết tag (public).

**Query Parameters**:
- `language?: string` - Language code

**Response** (200):
```typescript
{
  tag: {
    id: string;
    slug: string;
    name: string;
    description?: string;
    posts: Array<{
      id: string;
      slug: string;
      title: string;
      excerpt?: string;
    }>;
    availableLanguages: string[];
  };
}
```

### POST /api/tags
Tạo tag mới (admin only).

**Request**:
```typescript
{
  slug: string;
  translations: Array<{
    language: string;
    name: string;
    description?: string;
  }>;
}
```

**Response** (201):
```typescript
{
  tag: {
    id: string;
    slug: string;
    // ... other fields
  };
}
```

**Errors**:
- 401: Not authenticated
- 403: Not admin
- 400: Validation error
- 409: Slug already exists

### PUT /api/tags/[id]
Cập nhật tag (admin only).

**Request**: Same as POST /api/tags

**Response** (200): Same as POST /api/tags

### DELETE /api/tags/[id]
Xóa tag (admin only).

**Response** (200):
```typescript
{
  success: boolean;
}
```

## Comments API

### GET /api/comments
Lấy comments của một post (public).

**Query Parameters**:
- `postId: string` - Post ID
- `page?: number`
- `limit?: number`

**Response** (200):
```typescript
{
  comments: Array<{
    id: string;
    content: string;
    user?: {
      id: string;
      name: string;
      avatarUrl?: string;
    };
    parentId?: string;
    replies?: Comment[]; // Nested comments
    likeCount: number;
    createdAt: Date;
  }>;
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}
```

### POST /api/comments
Tạo comment mới (authenticated).

**Request**:
```typescript
{
  postId: string;
  content: string;
  parentId?: string; // For nested comments
}
```

**Response** (201):
```typescript
{
  comment: {
    id: string;
    content: string;
    user: {
      id: string;
      name: string;
    };
    createdAt: Date;
  };
}
```

**Errors**:
- 401: Not authenticated
- 400: Validation error
- 404: Post not found

### PUT /api/comments/[id]
Cập nhật comment (owner hoặc admin).

**Request**:
```typescript
{
  content: string;
}
```

**Response** (200): Same as POST /api/comments

**Errors**:
- 401: Not authenticated
- 403: Not owner or admin
- 404: Comment not found

### DELETE /api/comments/[id]
Xóa comment (owner hoặc admin).

**Response** (200):
```typescript
{
  success: boolean;
}
```

**Errors**:
- 401: Not authenticated
- 403: Not owner or admin
- 404: Comment not found

### POST /api/comments/[id]/moderate
Moderate comment (admin only).

**Request**:
```typescript
{
  status: 'approved' | 'rejected' | 'spam';
}
```

**Response** (200):
```typescript
{
  comment: {
    id: string;
    status: string;
  };
}
```

## Translations API

### GET /api/translations
Lấy system translations (public).

**Query Parameters**:
- `language: string` - Language code
- `namespace?: string` - Translation namespace

**Response** (200):
```typescript
{
  translations: Record<string, string>;
}
```

### POST /api/translations
Tạo/update translation (admin only).

**Request**:
```typescript
{
  key: string;
  language: string;
  value: string;
  namespace?: string;
}
```

**Response** (200):
```typescript
{
  translation: {
    id: string;
    key: string;
    language: string;
    value: string;
  };
}
```

## Error Response Format

Tất cả errors trả về format:

```typescript
{
  error: {
    code: string; // Error code
    message: string; // Human-readable message
    details?: any; // Additional error details
  };
}
```

**Common Error Codes**:
- `VALIDATION_ERROR` - Input validation failed
- `UNAUTHORIZED` - Not authenticated
- `FORBIDDEN` - Not authorized (wrong role)
- `NOT_FOUND` - Resource not found
- `CONFLICT` - Resource conflict (e.g., duplicate slug)
- `INTERNAL_ERROR` - Server error

## Rate Limiting

- Public APIs: 100 requests/minute
- Authenticated APIs: 200 requests/minute
- Admin APIs: 500 requests/minute

## Pagination

Tất cả list endpoints hỗ trợ pagination:
- `page`: Page number (1-based)
- `limit`: Items per page (max: 100)

Response luôn include `pagination` object với:
- `page`: Current page
- `limit`: Items per page
- `total`: Total items
- `totalPages`: Total pages

