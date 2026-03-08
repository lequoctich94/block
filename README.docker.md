# Quick Start - Docker Setup

## Khởi động nhanh

```bash
# 1. Copy environment file
cp .env.example .env

# 2. Khởi động PostgreSQL và Redis
docker-compose up -d

# 3. Kiểm tra services đang chạy
docker-compose ps

# 4. Xem logs (nếu cần)
docker-compose logs -f
```

## Các lệnh thường dùng

```bash
# Dừng services
docker-compose stop

# Khởi động lại
docker-compose start

# Dừng và xóa containers (giữ data)
docker-compose down

# Dừng và xóa tất cả (bao gồm data)
docker-compose down -v
```

## Kết nối

- **PostgreSQL**: `postgresql://blog_user:blog_password@localhost:5432/blog_db`
- **Redis**: `redis://:redis_password@localhost:6379`

## Xem thêm

Chi tiết đầy đủ: [docs/docker-setup.md](docs/docker-setup.md)

