# Block Khoa Hoc - Multilingual Blog Platform

Blog platform đa ngôn ngữ với khả năng mở rộng thành diễn đàn, giải thích các vấn đề phức tạp bằng ngôn ngữ IT.

## Tech Stack

- **Next.js 14+** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **next-intl** (Internationalization)
- **PostgreSQL** (Database)
- **Redis** (Cache)

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Environment Variables

```bash
cp .env.example .env
```

Chỉnh sửa `.env` với các giá trị phù hợp.

### 3. Start Docker Services (Database & Redis)

```bash
docker-compose up -d
```

### 4. Run Development Server

```bash
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000) trong browser.

## Project Structure

```
src/
├── app/              # Next.js App Router
├── components/       # React components
├── lib/              # Utilities & helpers
└── types/            # TypeScript types
```

## Documentation

- [Docker Setup Guide](docs/docker-setup.md)
- [Project Plan](.jai1/tasks/multilingual-blog-platform/)

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

