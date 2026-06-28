# Prime Storm — FreeFire Panel Website

## Project Overview

**Prime Storm** is a full-stack e-commerce web application for selling premium Free Fire gaming tools, activation keys, and digital products. It serves two audiences:

- **Customers** — browse products, view support pages, register/login, access downloads, and submit tickets.
- **Admins / Staff** — manage products, users, tickets, downloads, audit logs, and fine-grained role-based permissions through a dedicated admin panel.

## Tech Stack

| Layer         | Technology                                                |
|---------------|-----------------------------------------------------------|
| Framework     | Next.js 16 (App Router)                                   |
| Frontend      | React 19, TypeScript 5, Tailwind CSS v4                   |
| Database      | PostgreSQL + Prisma ORM                                   |
| Caching       | Redis (via ioredis, optional fallback)                    |
| Auth          | JWT (jsonwebtoken) + bcryptjs, cookie-based sessions      |
| Validation    | Zod v4                                                    |
| File Storage  | Vercel Blob (images, attachments)                         |
| Animations    | Framer Motion v12                                         |
| Icons         | Lucide React                                              |
| Deployment    | Vercel + Docker (PostgreSQL 16 + Redis 7)                 |

**Why these choices:** Next.js provides a unified full-stack framework with React Server Components. PostgreSQL + Prisma offer a type-safe, migration-backed database layer. Redis adds a performance caching layer that is entirely optional. Vercel Blob handles file uploads without dedicated infrastructure. JWT keeps auth simple and stateless.

## Key Features

- **Authentication & RBAC** — JWT-based login/register with 5 roles (OWNER, ADMIN, SUPPORT, MODERATOR, CLIENT) and 17 granular permissions.
- **Product Management** — Full CRUD with stock tracking, image uploads to Vercel Blob, and Redis-cached public listings (30s TTL).
- **Admin Dashboard** — Analytics with bar charts (products added per month, unique paying clients per month), summary stats, and stock table.
- **Ticket System** — Customer support tickets with messages and file attachments, manageable from both user profile and admin panel.
- **Download Center** — Managed downloadable items (external links or internal files), accessible via a modal from the top navigation.
- **Role-Based Access Control** — Server-side permission gates (`requirePermission`, `requireRole`) and a middleware layer protecting `/admin/*` and `/panel/*` routes.
- **Audit Logging** — All admin actions logged with actor, IP, user agent, and metadata.
- **Notifications** — In-app bell icon with unread count and dropdown.
- **Animated Landing Page** — Hero section, stats counters, trending products marquee, reviews carousel, and feature highlights (Framer Motion).
- **SEO** — Dynamic sitemap, robots.txt, and semantic HTML structure.
- **Session Cleanup** — Daily Vercel cron job to purge stale user sessions.

## Project Structure

```
├── prisma/                  # Database schema, migrations, seed data
├── public/                  # Static assets (images, icons, fonts)
├── scripts/                 # Utility scripts (logo sync, DB inspection)
├── src/
│   ├── app/                 # Next.js App Router pages + API routes
│   │   ├── api/             # Backend route handlers (auth, products,
│   │   │                    #   tickets, downloads, uploads, admin, etc.)
│   │   ├── settings/        # Admin panel sections (dashboard, products,
│   │   │                    #   users, tickets, permissions, audit logs)
│   │   ├── products/        # Customer-facing product catalog
│   │   ├── terms/           # Terms & Conditions page
│   │   └── support/         # Support page with contact form
│   ├── components/          # Reusable UI components
│   │   ├── auth/            # Login/Register modals
│   │   ├── home/            # Landing page sections (hero, trending, reviews)
│   │   ├── settings/        # Admin panel components
│   │   ├── products/        # ProductCard, etc.
│   │   └── ui/              # Primitives (Button, AnimatedCounter, etc.)
│   ├── lib/                 # Utilities (Prisma client, auth helpers, RBAC,
│   │                        #   permissions, audit logging, Redis, brand)
│   ├── services/            # Business logic (cache, cookies, auth guards)
│   └── middleware.ts         # Route protection middleware
├── Dockerfile               # Multi-stage production build
├── docker-compose.yml        # Full stack (PostgreSQL + Redis + Web)
├── next.config.ts            # Next.js configuration
└── vercel.json               # Vercel deployment + cron job config
```

The API (route handlers in `src/app/api/`) and UI (pages in `src/app/` and components in `src/components/`) are co-located within the Next.js App Router, keeping related backend and frontend code together while maintaining a clean separation of concerns.

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL (local or remote, e.g., Neon)
- Redis (optional — app falls back gracefully)
- npm

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env with your DATABASE_URL, JWT_SECRET, and optional REDIS_URL / BLOB_READ_WRITE_TOKEN

# 3. Generate Prisma client
npx prisma generate

# 4. Run database migrations
npx prisma migrate dev

# 5. (Optional) Seed with sample data
npm run db:seed
```

### Running

```bash
# Development
npm run dev          # URL set via NEXT_PUBLIC_APP_URL environment variable

# Production build
npm run build && npm start

# Docker (full stack)
docker compose up --build
```

### Key Scripts

| Command                 | Purpose                   |
|-------------------------|---------------------------|
| `npm run dev`           | Start dev server          |
| `npm run build`         | Production build          |
| `npm start`             | Start production server   |
| `npm run lint`          | Lint codebase             |
| `npm run db:seed`       | Seed database             |
| `npx prisma studio`     | Open Prisma Studio GUI    |