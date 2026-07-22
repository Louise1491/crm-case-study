import { PrismaClient } from "@/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { cache } from "react";

// Next.js patches global fetch inside server renders and caches responses in
// the Data Cache — which Vercel persists across deployments. libsql-over-http
// rides on global fetch, so without this, query results (keyed by SQL text)
// are served from stale cache entries indefinitely. Root cause of the
// 2026-07-21/22 "stale data" incident.
const noStoreFetch = (input: RequestInfo | URL, init?: RequestInit) =>
  fetch(input, { ...init, cache: "no-store" });

function createPrismaClient() {
  const rawUrl = process.env.TURSO_DATABASE_URL ?? process.env.DATABASE_URL ?? "file:./dev.db";
  const url = rawUrl.replace(/^libsql:\/\//, "https://");
  const adapter = new PrismaLibSql({
    url,
    authToken: process.env.TURSO_AUTH_TOKEN,
    fetch: noStoreFetch,
  });
  return new PrismaClient({ adapter });
}

// Long-lived connections can stay pinned to a stale Turso node serving a
// frozen data snapshot (proven 2026-07-22: a module-level singleton read
// pre-reseed data while a fresh client in the same render read current data).
// React cache() scopes one client per server request, so parallel queries in
// a render share a connection but nothing outlives the request.
const getPrisma = cache(createPrismaClient);

export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    return Reflect.get(getPrisma(), prop);
  },
});
