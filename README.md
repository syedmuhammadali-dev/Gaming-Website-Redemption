# Gaming Rewards Hub

Gaming Rewards Hub is a Next.js platform for verified gaming information, redeem-code status, guides, events, and entertainment-first virtual rewards. It is intentionally independent from game publishers and keeps advertising separate from rewards.

## Phase 1 setup

1. Copy `.env.example` to `.env` and set a pooled PostgreSQL `DATABASE_URL`, a direct migration-only `DATABASE_URL_UNPOOLED`, plus an `AUTH_SECRET` of at least 32 characters.
2. Install dependencies with `npm install`.
3. Generate the Prisma client with `npm run db:generate`.
4. Create the local schema with `npm run db:migrate -- --name init`.
5. Seed the initial games, categories, spin defaults, and site settings with `npm run db:seed`.
6. Run `npm run dev`.

The current phase includes the branded responsive shell, PostgreSQL/Prisma data model, seed data, environment validation, role hierarchy helpers, and reusable validation primitives. Authentication, public content routes, and the admin CMS are deliberately next-phase work; no placeholder login or reward behavior is presented as complete.

## Verification

```text
npm run typecheck
npm run lint
npm run build
```

The schema can also be checked without a database connection by setting a temporary `DATABASE_URL` in the shell and running Prisma's `validate` command.
