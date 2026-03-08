# Docker Setup Guide - Multilingual Blog Platform

## Tổng quan

Dự án sử dụng Docker Compose để chạy PostgreSQL và Redis một cách dễ dàng trong môi trường development.

## Yêu cầu

- Docker Desktop (Windows/Mac) hoặc Docker Engine + Docker Compose (Linux)
- Docker version >= 20.10
- Docker Compose version >= 2.0

## Cấu trúc Docker

### Services

1. **PostgreSQL 16** - Database chính
   - Port: `5432`
   - Volume: `postgres_data` (persistent storage)
   - Health check: Tự động kiểm tra database ready

2. **Redis 7** - Cache server
   - Port: `6379`
   - Volume: `redis_data` (persistent storage)
   - AOF (Append Only File) enabled cho data persistence
   - Password protected

## Cách sử dụng

### 1. Khởi động services

```bash
# Khởi động tất cả services
docker-compose up -d

# Xem logs
docker-compose logs -f

# Xem logs của service cụ thể
docker-compose logs -f postgres
docker-compose logs -f redis
```

### 2. Dừng services

```bash
# Dừng services (giữ data)
docker-compose stop

# Dừng và xóa containers (giữ data)
docker-compose down

# Dừng và xóa containers + volumes (xóa hết data)
docker-compose down -v
```

### 3. Kiểm tra status

```bash
# Xem status các containers
docker-compose ps

# Kiểm tra health
docker-compose ps
# Status sẽ hiển thị "healthy" nếu services chạy tốt
```

### 4. Kết nối database

Sau khi khởi động, có thể kết nối database bằng:

```bash
# Sử dụng psql
psql -h localhost -p 5432 -U blog_user -d blog_db

# Hoặc dùng Docker exec
docker-compose exec postgres psql -U blog_user -d blog_db
```

### 5. Kết nối Redis

```bash
# Sử dụng redis-cli
redis-cli -h localhost -p 6379 -a redis_password

# Hoặc dùng Docker exec
docker-compose exec redis redis-cli -a redis_password
```

## Environment Variables

Tạo file `.env` từ `.env.example`:

```bash
cp .env.example .env
```

Sau đó chỉnh sửa các giá trị trong `.env`:

```bash
# Database
POSTGRES_USER=blog_user
POSTGRES_PASSWORD=blog_password  # Đổi password mạnh hơn
POSTGRES_DB=blog_db
POSTGRES_PORT=5432

# Redis
REDIS_PASSWORD=redis_password  # Đổi password mạnh hơn
REDIS_PORT=6379

# Connection strings (sẽ tự động dùng values trên)
DATABASE_URL=postgresql://blog_user:blog_password@localhost:5432/blog_db
REDIS_URL=redis://:redis_password@localhost:6379
```

## Data Persistence

Dữ liệu được lưu trong Docker volumes:

- `postgres_data`: Database data
- `redis_data`: Redis data

Volumes này sẽ tồn tại ngay cả khi containers bị xóa, trừ khi bạn chạy `docker-compose down -v`.

### Backup database

```bash
# Backup
docker-compose exec postgres pg_dump -U blog_user blog_db > backup.sql

# Restore
docker-compose exec -T postgres psql -U blog_user blog_db < backup.sql
```

### Backup Redis

```bash
# Redis tự động persist data với AOF
# Manual backup
docker-compose exec redis redis-cli -a redis_password SAVE
```

## Troubleshooting

### Port đã được sử dụng

Nếu port 5432 hoặc 6379 đã được sử dụng, thay đổi trong `.env`:

```bash
POSTGRES_PORT=5433
REDIS_PORT=6380
```

Và cập nhật `docker-compose.yml` hoặc connection strings.

### Database không kết nối được

1. Kiểm tra container đang chạy:
   ```bash
   docker-compose ps
   ```

2. Kiểm tra logs:
   ```bash
   docker-compose logs postgres
   ```

3. Kiểm tra health:
   ```bash
   docker-compose exec postgres pg_isready -U blog_user
   ```

### Redis không kết nối được

1. Kiểm tra container:
   ```bash
   docker-compose ps redis
   ```

2. Test connection:
   ```bash
   docker-compose exec redis redis-cli -a redis_password PING
   # Nên trả về: PONG
   ```

### Reset tất cả data

```bash
# Dừng và xóa tất cả
docker-compose down -v

# Khởi động lại
docker-compose up -d
```

## Production Considerations

⚠️ **Lưu ý**: Setup này chỉ dành cho development!

Cho production:

1. **Không expose ports ra ngoài**: Xóa `ports` mapping hoặc chỉ expose trong internal network
2. **Strong passwords**: Đổi tất cả passwords mạnh
3. **SSL/TLS**: Setup SSL cho database connections
4. **Backup strategy**: Implement automated backups
5. **Resource limits**: Thêm `deploy.resources` limits trong docker-compose.yml
6. **Separate networks**: Tách networks cho security
7. **Secrets management**: Sử dụng Docker secrets hoặc external secret manager

## Useful Commands

```bash
# Xem resource usage
docker stats

# Xem disk usage
docker system df

# Clean up unused resources
docker system prune

# Restart một service cụ thể
docker-compose restart postgres
docker-compose restart redis

# Rebuild containers (nếu thay đổi config)
docker-compose up -d --build
```

## Next Steps

Sau khi Docker services chạy:

1. Setup database schema (migrations)
2. Seed initial data
3. Configure Redis client trong application
4. Test connections

Xem thêm trong `implementation-phases.md` để biết chi tiết setup database.

