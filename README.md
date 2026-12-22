# Brevet Hub - Intellectual Property Marketplace

Brevet Hub connects patent inventors with potential buyers and licensees.

## Technology

- Next.js 14 App Router and React 18
- TypeScript
- MySQL with Prisma ORM
- NextAuth.js
- Tailwind CSS, Radix UI and Lucide React

## Requirements

- Node.js 20 (see `.nvmrc`)
- npm
- MySQL 8 or a compatible MySQL service

## Local installation

1. Clone the repository and enter the project directory:
   ```bash
   git clone https://github.com/jean353/BREVET.git
   cd BREVET
   ```
2. Install dependencies:
   ```bash
   npm ci
   ```
3. Copy `.env.example` to `.env` and set valid local values. Never commit `.env`.
4. For a new, disposable development database only, synchronize the Prisma schema:
   ```bash
   npx prisma db push
   ```
   Do not run `db push` against a production database or a database containing valuable data without a reviewed migration plan and a verified backup.
5. Start the development server:
   ```bash
   npm run dev
   ```

Open http://localhost:3000.

## Administrator initialization

The seed script no longer contains a default administrator password. To create the initial administrator, set `ADMIN_EMAIL` and a unique `ADMIN_PASSWORD` (at least 12 characters) in the environment, then run:

```bash
npx prisma db seed
```

The seed is create-only: if that email already exists, it does not reset the existing account's password. Remove the seed credentials from the environment after initialization.

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for the deployment checklist, required environment variables and database safety notes. BREVET requires a Node.js server runtime; a static-only hosting plan is not sufficient.

## Main workflows

- Inventors can register and submit patents.
- Buyers can browse verified patents and contact inventors.
- Administrators can review and approve or reject submitted patents.

## CI

GitHub Actions runs dependency installation, Prisma validation/generation, linting and a production build. See `.github/workflows/ci.yml`.
