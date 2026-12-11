/**
 * Database entry point.
 * - DATABASE_URL set   -> PostgreSQL via Drizzle (production & optional local)
 * - DATABASE_URL unset -> file-based store in data/creations.json (dev only)
 * - production + no DATABASE_URL -> throws a clear configuration error
 */
import { db as pgDb, ensurePgSchema } from "./pg";
import { db as fileDb } from "./file-store";

const hasUrl = !!process.env.DATABASE_URL;

const missingUrlError =
  "DATABASE_URL is not configured. Add your PostgreSQL connection string in your hosting environment variables (e.g. Neon, Supabase, or Vercel Postgres).";

export const db: any = hasUrl
  ? pgDb
  : process.env.NODE_ENV === "production"
    ? new Proxy({} as any, {
        get() {
          throw new Error(missingUrlError);
        },
      })
    : fileDb;

export async function ensureDbReady() {
  if (hasUrl) {
    await ensurePgSchema();
  } else if (process.env.NODE_ENV === "production") {
    throw new Error(missingUrlError);
  }
}

export { creations } from "./schema";
