# Post-Mortem: Next.js Data Cache Silently Caching Prisma HTTP Queries

**Date resolved:** July 21, 2026
**Files affected:** `src/lib/prisma.ts`

## Symptoms

- Detail pages served stale data referencing records that no longer existed in the database
- List pages linked to IDs that returned 404 on click-through
- `/api/db-check` (diagnostic endpoint) returned fresh data from the same database, same connection string, same process
- Symptom persisted across:
  - Vercel redeploys
  - Cache-busting response headers (`x-vercel-cache: MISS`, `no-store`)
  - Browser hard refresh and incognito mode
  - Environment variable updates
  - Migration to a brand-new Turso database

Dev server exhibited the same behavior locally after `prisma db seed`; restarting the dev server cleared it temporarily.

## Root Cause

`@libsql/client` uses the global `fetch` when talking to Turso over HTTP. Next.js 14 patches the global `fetch` inside Server Components and caches responses in its Data Cache, keyed on URL + request body (i.e., SQL text).

On Vercel, the Data Cache is persisted across deployments.

Consequences:

- Page components issued the same Prisma queries on every render → identical SQL text → cache hit → stale results returned indefinitely
- Diagnostic queries written ad-hoc had different SQL text each time → cache miss → fresh results
- Neither redeploy nor database swap invalidated the cache (cache lives at the framework layer, not the deploy or DB layer)

## Fix

Pass a custom `fetch` to the libsql client that opts every database request out of the Data Cache:

```typescript
// src/lib/prisma.ts
const libsql = createClient({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN!,
  fetch: (input, init) =>
    fetch(input, { ...init, cache: "no-store" }),
});
```

This restores expected behavior: every database request goes to Turso, no framework-level caching.

## ⚠️ Critical Maintenance Rule

**Do not remove the custom `fetch` in `src/lib/prisma.ts`.**

The parameter looks like it could be safely dropped or simplified. **It cannot.** Removing it will silently re-introduce this bug in production. The bug will not surface immediately in local development — it typically appears after the first reseed or schema change following the removal, at which point diagnosing it a second time will take hours.

If a future migration replaces the libsql client with something else, ensure the replacement also bypasses the Next.js Data Cache for all database traffic.

## Diagnostic Procedure for Similar Issues

If page-rendered data appears "frozen" while a fresh API query on the same route returns correct data:

1. **Check `src/lib/prisma.ts`** — verify the `cache: "no-store"` custom fetch is still present. If missing, this is the bug. Restore and redeploy.
2. **If present, run a two-client diff in a single request.** Add a temporary API route that runs the same query through two clients (e.g., Prisma and raw `@libsql/client`) and returns both results. If they disagree, the issue is at the client/transport layer, not the database.
3. **Confirm the cache layer.** Add explicit `cache: "no-store"` or `revalidate: 0` to the affected route. If that fixes it, some other request is still going through Next.js's Data Cache.
4. **Rule out non-cache causes only after the above.** Do not start with hypotheses like "database replica lag" or "connection pooling" — those diagnostic paths cost hours and rarely apply to this stack.

## Non-Fixes

The following did **not** resolve the issue and can be skipped in future diagnosis:

- Updating `TURSO_DATABASE_URL` in Vercel environment variables
- Manual redeploy from Vercel dashboard
- Migrating to a new Turso database
- Response header adjustments (`Cache-Control`, `no-store`)
- Route-level `export const dynamic = 'force-dynamic'` on affected pages
- Route-level `export const revalidate = 0` on affected pages

These were tried during investigation. None addressed the root cause because the cache lives inside `fetch`, below the route configuration layer.

## References

- Related file: `src/lib/prisma.ts`
- Next.js Data Cache documentation: https://nextjs.org/docs/app/building-your-application/caching#data-cache
- `@libsql/client` fetch usage: https://github.com/tursodatabase/libsql-client-ts
