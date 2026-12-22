# Deployment checklist

BREVET is a Next.js App Router application using server-side functionality, API routes, NextAuth.js, Prisma and MySQL. Deploy it as a Node.js application with a persistent server process. Do not use static export hosting.

## Runtime requirements

- Node.js 20.x (also recorded in `.nvmrc`)
- npm and the repository's `package-lock.json`
- A reachable MySQL database
- A hosting plan that supports a persistent Node.js process running `npm run start`
- Sufficient memory/CPU for Next.js production builds and runtime
- HTTPS and environment-variable configuration

## Build and start

```bash
npm ci
npm run build
npm run start
```

The `postinstall` script generates the Prisma Client. The production start command is `next start`, which serves the Next.js application including its server routes.

## Required environment variables

Configure these in the hosting control panel; do not commit real values:

- `DATABASE_URL`: MySQL connection string supplied by the database provider.
- `NEXTAUTH_URL`: canonical HTTPS URL of the deployed application.
- `NEXTAUTH_SECRET`: unique cryptographically random secret for this environment.

For the one-time administrator seed only:

- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`: unique password of at least 12 characters.

Do not use example values or CI secrets in production. Do not expose database credentials or authentication secrets to browser-side variables (for example, names beginning with `NEXT_PUBLIC_`).

## Database safety - deployment is blocked until this is completed

The repository currently contains `prisma/schema.prisma` but no versioned `prisma/migrations` directory. The current README historically used `prisma db push`; this is not a safe production migration strategy for a database that may contain data.

Before the first production deployment:

1. Determine whether a production database already exists and whether it contains data.
2. Take a provider-level backup and verify that it can be restored.
3. Compare the Prisma schema with the actual target database.
4. Create and review a baseline migration strategy against a disposable copy or staging database. Do not guess a migration from the schema alone.
5. Verify that the migration preserves existing records and indexes.
6. Only then use `npx prisma migrate deploy` as part of release deployment.

Never run `prisma migrate dev`, `prisma db push`, or destructive schema commands against production as an improvised fix.

## First deployment smoke tests

- Home page loads over HTTPS.
- Registration and login work.
- Session survives navigation and refresh.
- Role-based access works for BUYER, INVENTOR and ADMIN.
- Patent creation, listing, detail, editing and moderation work.
- Favorites and messaging work.
- Admin dashboards and API routes reject unauthorized users.
- Uploaded files/images (if used) persist across restarts; confirm their storage strategy because local ephemeral disk may be lost.
- Restart the Node.js process and verify the app recovers.
- Verify database backup and restore procedure.

## HostDive plan acceptance checklist

Do not purchase or deploy until HostDive confirms in writing that the exact plan includes:

- Node.js 20.x and a persistent process suitable for Next.js `next start`.
- Support for Next.js App Router server rendering and API routes.
- SSH or an equivalent terminal/build workflow, with npm commands.
- Environment variables/secrets.
- MySQL database, connection limits and remote/local access details.
- Enough RAM, CPU and process limits for the app and production build.
- SSL/HTTPS, custom domain, storage, backup/restore and renewal pricing.

A generic mention of Node.js/MySQL is not proof that this specific low-cost plan can run this application. Test on staging before importing production data.
