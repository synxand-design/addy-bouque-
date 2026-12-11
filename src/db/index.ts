/**
 * Database entry point.
 * - DATABASE_URL set   -> PostgreSQL via Drizzle (production)
 * - DATABASE_URL unset -> file-based store in data/creations.json (dev only)
 * - production + no DATABASE_URL -> every DB call throws a clear error
 *   (deferred so `next build` and page-data collection still work)
 */
import { db as pgDb } from "./pg";
import { db as fileDb } from "./file-store";

const hasUrl = !!process.env.DATABASE_URL;

const missingUrlError =
  "DATABASE_URL is required in production. Set it to your PostgreSQL connection string " +
  "(e.g. postgresql://user:password@host:5432/dbname) and run the Drizzle schema push.";

export const db: any = hasUrl
  ? pgDb
  : process.env.NODE_ENV === "production"
    ? new Proxy({} as any, {
        get() {
          throw new Error(missingUrlError);
        },
      })
    : fileDb;

export { creations } from "./schema";
