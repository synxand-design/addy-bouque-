/** PostgreSQL + Drizzle database — used when DATABASE_URL is set. */
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const databaseUrl = process.env.DATABASE_URL;

const globalForDb = globalThis as typeof globalThis & {
  __bloomlyPgPool?: Pool;
  __bloomlyPgSchemaPromise?: Promise<void>;
};

const isLocalDb = !databaseUrl || /@(localhost|127\.0\.0\.1)(:|\/)/i.test(databaseUrl) || /sslmode=disable/i.test(databaseUrl);

const pool = databaseUrl
  ? globalForDb.__bloomlyPgPool ??
    new Pool({
      connectionString: databaseUrl,
      max: 5,
      ssl: isLocalDb ? undefined : { rejectUnauthorized: false },
    })
  : null;

if (pool && process.env.NODE_ENV !== "production") {
  globalForDb.__bloomlyPgPool = pool;
}

export async function ensurePgSchema() {
  if (!pool) return;
  if (!globalForDb.__bloomlyPgSchemaPromise) {
    globalForDb.__bloomlyPgSchemaPromise = pool
      .query(
        `CREATE TABLE IF NOT EXISTS creations (
          id text PRIMARY KEY,
          occasion text NOT NULL,
          title text NOT NULL DEFAULT '',
          recipient text NOT NULL DEFAULT '',
          sender text NOT NULL DEFAULT '',
          message text NOT NULL DEFAULT '',
          data jsonb NOT NULL,
          photos jsonb NOT NULL DEFAULT '[]'::jsonb,
          music text,
          music_name text,
          views integer NOT NULL DEFAULT 0,
          created_at timestamptz NOT NULL DEFAULT now()
        );`,
      )
      .then(() => undefined)
      .catch((err) => {
        globalForDb.__bloomlyPgSchemaPromise = undefined;
        throw err;
      });
  }
  await globalForDb.__bloomlyPgSchemaPromise;
}

export const db = pool ? drizzle(pool) : null;
export { pool };
