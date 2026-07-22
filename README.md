# CRE CRM

Vertical CRM for commercial real estate — tracks contacts, properties, and the relationships between them for deal sourcing. Case study / demo project.

## Tech Stack

- [Next.js 14](https://nextjs.org) (App Router) + TypeScript
- [Prisma 7](https://www.prisma.io) with `@prisma/adapter-libsql`
- [Turso](https://turso.tech) (libSQL) — hosted SQLite; plain SQLite file for local-only dev
- [shadcn/ui](https://ui.shadcn.com) + Tailwind CSS v4
- [Claude API](https://docs.claude.com) — AI Extract feature (phone / follow-up date detection from notes)
- Deployed on [Vercel](https://vercel.com)

## Local Development

```bash
git clone https://github.com/Louise1491/crm-case-study.git
cd crm-case-study
npm install
cp .env.example .env      # then fill in values (see below)
npx prisma migrate dev    # applies migrations (local SQLite only — see note)
npx prisma db seed        # clears all tables and seeds demo data
npm run dev               # http://localhost:3000
```

> **Migration note:** `prisma migrate dev` only works when the datasource is a
> local `file:` URL (leave `TURSO_DATABASE_URL` unset). Against Turso, apply the
> SQL in `prisma/migrations/*/migration.sql` with a small `@libsql/client`
> script instead — `libsql://` URLs are not supported by Prisma Migrate.

The database URL is resolved as `TURSO_DATABASE_URL` → `DATABASE_URL` → `file:./dev.db`, in both the app (`src/lib/prisma.ts`) and Prisma tooling (`prisma.config.ts`).

## Environment Variables

| Variable | Required | Purpose |
|---|---|---|
| `TURSO_DATABASE_URL` | Yes (prod) | Turso database URL (`libsql://...`). Omit locally to use SQLite. |
| `TURSO_AUTH_TOKEN` | Yes (prod) | Turso auth token. |
| `ANTHROPIC_API_KEY` | Optional | Only needed for the AI Extract button on the contact Log Activity form. The feature fails silently without it. |

Put them in `.env` (loaded by both Next.js and the Prisma CLI/seed scripts, which use `dotenv`).

> Do not remove the `cache: "no-store"` custom fetch in `src/lib/prisma.ts` —
> without it Next.js caches libsql HTTP responses in its Data Cache and serves
> stale query results indefinitely.

## Deploying to Vercel

1. Import the GitHub repo into Vercel (framework preset: Next.js — no config needed; `npm run build` runs `prisma generate` automatically).
2. Set `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, and optionally `ANTHROPIC_API_KEY` under Settings → Environment Variables.
3. Deploy. Pushes to `main` auto-deploy to production. After changing env variables, trigger a redeploy for them to take effect.

## Project Structure

```
src/app/            App Router pages and API routes
  contacts/         Contact list, detail, edit, activity log, AI extract
  properties/       Property list, detail, listing history, filters
  call-queue/       Follow-up queue ordered by next action date
  api/ai-extract/   Claude API endpoint for phone/date extraction
src/lib/            Prisma client (per-request, no-store fetch), shared helpers
src/components/ui/  shadcn/ui components
prisma/             Schema, migrations, seed script
docs/               Documentation (being rewritten for public release)
```

## Data Privacy

Contact data is a sensitive company asset. Do not deploy to additional public
infrastructure or share database credentials without team approval.

## Documentation

Detailed architecture documentation and case studies are
being rewritten for public release. See [docs/](./docs/)
for status.
