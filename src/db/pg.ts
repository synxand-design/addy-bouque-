/** PostgreSQL + Drizzle database — used when DATABASE_URL is set. */
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const databaseUrl = process.env.DATABASE_URL;

const globalForDb = globalThis as typeof globalThis & {
  __bloomlyPgPool?: Pool;
};

const pool = databaseUrl
  ? globalForDb.__bloomlyPgPool ?? new Pool({ connectionString: databaseUrl })
  : null;

if (pool && process.env.NODE_ENV !== "production") {
  globalForDb.__bloomlyPgPool = pool;
}

export const db = pool ? drizzle(pool) : null;
export { pool };
