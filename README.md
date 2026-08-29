# Airtrive Task Tracking & Management Backend

A clean, production-oriented Node.js/TypeScript/Express backend for tracking tasks, projects, comments and attachments.

## Stack

- Node.js 20
- TypeScript
- Express
- PostgreSQL
- Prisma ORM
- JWT authentication
- bcrypt password hashing
- pino logging
- Jest + Supertest

## Quick start

1. Install dependencies:

```bash
npm install
```

2. Copy and fill in environment variables:

```bash
cp .env.example .env
```

3. Generate the Prisma client and run migrations:

```bash
npx prisma generate
npx prisma migrate dev
```

4. Start in development:

```bash
npm run dev
```

## Environment variables

See `.env.example` for the full list. The main values are:

- `DATABASE_URL` — PostgreSQL connection string
- `JWT_SECRET` — strong random secret for JWT signing
- `JWT_EXPIRES_IN` — token lifetime
- `CORS_ORIGIN` — allowed CORS origin
- `MAX_FILE_SIZE` — max attachment size in bytes
- `ALLOWED_MIME_TYPES` — comma-separated attachment MIME types
- `STORAGE_DIR` — local attachment storage directory

## Testing

Tests use Jest and Supertest. They expect a test PostgreSQL database configured through `DATABASE_URL`.

```bash
npm test
```

## Docker

A `Dockerfile` and `docker-compose.yml` are provided. To run the whole stack:

```bash
docker compose up --build
```

## API

All endpoints are under `/api/v1/`.

Key routes:

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `GET /api/v1/me`
- `GET /api/v1/me/tasks`
- `POST /api/v1/projects`
- `GET /api/v1/projects/:projectId`
- `POST /api/v1/projects/:projectId/members`
- `POST /api/v1/projects/:projectId/tasks`
- `GET /api/v1/projects/:projectId/tasks`
- `GET /api/v1/tasks/:taskId`
- `PATCH /api/v1/tasks/:taskId/status`
- `PATCH /api/v1/tasks/:taskId/assignee`
- `POST /api/v1/tasks/:taskId/comments`
- `GET /api/v1/tasks/:taskId/comments`
- `POST /api/v1/tasks/:taskId/attachments`
- `GET /api/v1/tasks/:taskId/attachments`
