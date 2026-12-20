# doomscrolling-tracker-backend

This is the backend project using ExpressJS, PostgreSQL, and Prisma for the doomscrolling tracker application.

## Requirements

- Node.js 20+
- PostgreSQL 14+

## Setup

```bash
npm install
cp .env.example .env
npm run prisma:generate
npm run prisma:migrate
npm run dev
```

The server starts at `http://localhost:3000` by default.

## Environment

Set `DATABASE_URL` in `.env` to your PostgreSQL connection string:

```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/doomscrolling_tracker?schema=public"
```

## Useful Scripts

- `npm run dev` - start the API with file watching
- `npm start` - start the API
- `npm run typecheck` - run TypeScript checks
- `npm run prisma:generate` - generate the Prisma client
- `npm run prisma:migrate` - create and apply a development migration
- `npm run prisma:studio` - open Prisma Studio

## Health Checks

- `GET /health` - API health
- `GET /health/db` - PostgreSQL connectivity through Prisma

## API Documentation

Start the server and open `http://localhost:3000/docs/` for the interactive Swagger UI.

The generated OpenAPI document is also available as JSON at `GET /docs.json`.

## Authentication Session Notes

- Refresh and logout use the `refreshToken` HTTP-only cookie.
- Browser clients must call refresh/logout with credentials enabled.
- Native Flutter Android/iOS clients must use a secure persistent cookie manager so the refresh cookie is retained and sent with refresh/logout requests.
