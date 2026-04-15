# Render Deploy Guide

This project is prepared for deployment on Render with:

- a Node.js web service for the Next.js app
- a private MySQL service backed by a persistent disk
- automatic database URL assembly from Render-provided MySQL environment variables
- startup migrations and idempotent demo seeding

## Files Added

- `render.yaml`
- `scripts/render-command.mjs`
- `src/app/api/health/route.ts`

## Deploy Steps

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. In Render, click `New` -> `Blueprint`.
3. Connect the repository that contains this project.
4. Render will detect `render.yaml` and show two services:
   - `manga-project-web`
   - `manga-project-mysql`
5. Enter values for:
   - `MYSQL_PASSWORD`
   - `MYSQL_ROOT_PASSWORD`
6. Create the Blueprint.

## What Happens During Deploy

- Build:
  - installs dependencies
  - runs `prisma generate`
  - builds the Next.js app
- Start:
  - runs `prisma migrate deploy`
  - runs `npm run db:seed`
  - starts Next.js on Render's assigned port

Because the seed script uses upserts, repeated starts do not create duplicate demo users or sample manga records.

## Demo Accounts After Deploy

- `admin@example.com` / `admin123`
- `demoadmin@example.com` / `demoadmin123`
- `demo@example.com` / `demo123`
- `premium@example.com` / `premium123`
- `user@example.com` / `user123`

## Notes

- Render Blueprints do not support variable interpolation directly, so this repo uses `scripts/render-command.mjs` to build `DATABASE_URL` from `MYSQL_*` variables at build and runtime.
- The MySQL private service uses the official Render MySQL example repository and stores data on `/var/lib/mysql`.
- The web service health check uses `/api/health`.
