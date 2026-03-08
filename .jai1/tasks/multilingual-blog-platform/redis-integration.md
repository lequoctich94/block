# Redis Integration Guide

## Tổng quan

Redis được sử dụng để cache các dữ liệu thường xuyên truy cập, giúp tăng tốc độ tải trang.

## Use Cases

### 1. Post Caching
- Cache post detail pages
- Cache post lists với pagination
- Cache related posts

### 2. Tag Caching
- Cache popular tags
- Cache tag translations

### 3. Search Results
- Cache search queries và results
- Giảm load database cho các queries phổ biến

### 4. Session Storage
- Store session data (nếu không dùng database)
- Store temporary data

### 5. Rate Limiting
- Track API request counts
- Implement rate limiting

## Implementation

### 1. Setup Redis Client

Tạo `src/lib/redis/client.ts`:

```typescript
import { createClient } from 'redis';

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
const redisPassword = process.env.REDIS_PASSWORD;

const client = createClient({
  url: redisUrl,
  password: redisPassword,
  socket: {
    reconnectStrategy: (retries) => {
      if (retries > 10) {
        return new Error('Too many retries');
      }
      return Math.min(retries * 100, 3000);
    },
  },
});

client.on('error', (err) => {
  console.error('Redis Client Error:', err);
});

client.on('connect', () => {
  console.log('Redis Client Connected');
});

// Connect client
if (!client.isOpen) {
  client.connect().catch(console.error);
}

export default client;
```

### 2. Cache Utility Functions

Tạo `src/lib/redis/cache.ts`:

```typescript
import client from './client';

const DEFAULT_TTL = 3600; // 1 hour

export interface CacheOptions {
  ttl?: number; // Time to live in seconds
  namespace?: string;
}

function getKey(key: string, namespace?: string): string {
  return namespace ? `${namespace}:${key}` : key;
}

export async function get<T>(key: string, namespace?: string): Promise<T | null> {
  try {
    if (!client.isOpen) {
      await client.connect();
    }
    const fullKey = getKey(key, namespace);
    const value = await client.get(fullKey);
    return value ? (JSON.parse(value) as T) : null;
  } catch (error) {
    console.error('Redis GET error:', error);
    return null;
  }
}

export async function set<T>(
  key: string,
  value: T,
  options?: CacheOptions
): Promise<boolean> {
  try {
    if (!client.isOpen) {
      await client.connect();
    }
    const fullKey = getKey(key, options?.namespace);
    const serialized = JSON.stringify(value);
    const ttl = options?.ttl || DEFAULT_TTL;
    
    await client.setEx(fullKey, ttl, serialized);
    return true;
  } catch (error) {
    console.error('Redis SET error:', error);
    return false;
  }
}

export async function del(key: string, namespace?: string): Promise<boolean> {
  try {
    if (!client.isOpen) {
      await client.connect();
    }
    const fullKey = getKey(key, namespace);
    await client.del(fullKey);
    return true;
  } catch (error) {
    console.error('Redis DEL error:', error);
    return false;
  }
}

export async function delPattern(pattern: string, namespace?: string): Promise<number> {
  try {
    if (!client.isOpen) {
      await client.connect();
    }
    const fullPattern = namespace ? `${namespace}:${pattern}` : pattern;
    const keys = await client.keys(fullPattern);
    
    if (keys.length === 0) return 0;
    
    return await client.del(keys);
  } catch (error) {
    console.error('Redis DEL PATTERN error:', error);
    return 0;
  }
}

export async function exists(key: string, namespace?: string): Promise<boolean> {
  try {
    if (!client.isOpen) {
      await client.connect();
    }
    const fullKey = getKey(key, namespace);
    const result = await client.exists(fullKey);
    return result === 1;
  } catch (error) {
    console.error('Redis EXISTS error:', error);
    return false;
  }
}
```

### 3. Cache Keys Strategy

Tạo `src/lib/redis/keys.ts`:

```typescript
export const CacheKeys = {
  // Posts
  post: (id: string, language: string) => `post:${id}:${language}`,
  postList: (page: number, language: string, filters?: string) => 
    `posts:list:${page}:${language}${filters ? `:${filters}` : ''}`,
  postSlug: (slug: string, language: string) => `post:slug:${slug}:${language}`,
  
  // Tags
  tag: (id: string, language: string) => `tag:${id}:${language}`,
  tagList: (language: string) => `tags:list:${language}`,
  popularTags: (language: string, limit: number) => 
    `tags:popular:${language}:${limit}`,
  
  // Search
  search: (query: string, language: string, page: number) => 
    `search:${query}:${language}:${page}`,
  
  // Comments
  comments: (postId: string, page: number) => `comments:${postId}:${page}`,
  
  // System
  translations: (language: string, namespace?: string) => 
    `translations:${language}${namespace ? `:${namespace}` : ''}`,
} as const;
```

### 4. Cache Invalidation Strategy

```typescript
// Khi post được update/delete
export async function invalidatePostCache(postId: string) {
  await delPattern(`post:${postId}:*`);
  await delPattern('posts:list:*'); // Invalidate all post lists
  await delPattern('search:*'); // Invalidate search cache
}

// Khi tag được update/delete
export async function invalidateTagCache(tagId: string) {
  await delPattern(`tag:${tagId}:*`);
  await delPattern('tags:list:*');
  await delPattern('tags:popular:*');
}

// Khi comment được thêm/update/delete
export async function invalidateCommentCache(postId: string) {
  await delPattern(`comments:${postId}:*`);
}
```

## Usage Examples

### 1. Cache Post Detail

```typescript
import { get, set } from '@/lib/redis/cache';
import { CacheKeys } from '@/lib/redis/keys';

export async function getPostBySlug(slug: string, language: string) {
  // Try cache first
  const cacheKey = CacheKeys.postSlug(slug, language);
  const cached = await get(cacheKey, 'posts');
  
  if (cached) {
    return cached;
  }
  
  // Fetch from database
  const post = await db.post.findBySlug(slug, language);
  
  if (post) {
    // Cache for 1 hour
    await set(cacheKey, post, { 
      namespace: 'posts', 
      ttl: 3600 
    });
  }
  
  return post;
}
```

### 2. Cache Post List

```typescript
export async function getPosts(filters: PostFilters, language: string) {
  const cacheKey = CacheKeys.postList(
    filters.page, 
    language, 
    JSON.stringify(filters)
  );
  
  const cached = await get(cacheKey, 'posts');
  if (cached) return cached;
  
  const posts = await db.post.findMany(filters, language);
  
  // Cache for 30 minutes (lists change more frequently)
  await set(cacheKey, posts, { 
    namespace: 'posts', 
    ttl: 1800 
  });
  
  return posts;
}
```

### 3. Cache Tags

```typescript
export async function getPopularTags(language: string, limit: number = 10) {
  const cacheKey = CacheKeys.popularTags(language, limit);
  const cached = await get(cacheKey, 'tags');
  
  if (cached) return cached;
  
  const tags = await db.tag.findPopular(language, limit);
  
  // Cache for 2 hours (tags don't change often)
  await set(cacheKey, tags, { 
    namespace: 'tags', 
    ttl: 7200 
  });
  
  return tags;
}
```

### 4. Cache Search Results

```typescript
export async function searchPosts(query: string, language: string, page: number) {
  const cacheKey = CacheKeys.search(query, language, page);
  const cached = await get(cacheKey, 'search');
  
  if (cached) return cached;
  
  const results = await db.post.search(query, language, page);
  
  // Cache for 15 minutes (search results can change)
  await set(cacheKey, results, { 
    namespace: 'search', 
    ttl: 900 
  });
  
  return results;
}
```

## Cache Warming

Tạo script để pre-cache popular content:

```typescript
// scripts/warm-cache.ts
import { getPopularPosts, getPopularTags } from '@/lib/services';

export async function warmCache() {
  const languages = ['vi', 'en'];
  
  for (const lang of languages) {
    // Cache popular posts
    await getPopularPosts(lang, 10);
    
    // Cache popular tags
    await getPopularTags(lang, 20);
  }
}
```

## Monitoring

### Redis Stats

```typescript
export async function getRedisStats() {
  if (!client.isOpen) {
    await client.connect();
  }
  
  const info = await client.info('stats');
  const memory = await client.info('memory');
  
  return {
    stats: parseInfo(info),
    memory: parseInfo(memory),
  };
}
```

## Best Practices

1. **TTL Strategy**:
   - Static content (tags, translations): 2-4 hours
   - Post details: 1 hour
   - Post lists: 30 minutes
   - Search results: 15 minutes

2. **Cache Invalidation**:
   - Invalidate related caches khi data thay đổi
   - Use patterns để invalidate nhiều keys cùng lúc

3. **Error Handling**:
   - Always fallback to database nếu Redis fails
   - Log errors nhưng không break application

4. **Memory Management**:
   - Set max memory trong Redis config
   - Use eviction policy (allkeys-lru)

5. **Development**:
   - Có thể disable cache trong development
   - Use shorter TTL trong development

## Dependencies

```bash
npm install redis
npm install -D @types/redis
```

## Environment Variables

```bash
REDIS_URL=redis://:password@localhost:6379
REDIS_PASSWORD=redis_password
```

## Testing

```typescript
// Test Redis connection
import client from '@/lib/redis/client';

async function testRedis() {
  await client.connect();
  await client.set('test', 'value');
  const value = await client.get('test');
  console.log('Redis test:', value);
  await client.disconnect();
}
```

