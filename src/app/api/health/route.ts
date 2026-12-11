import { db, ensureDbReady } from "@/db";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureDbReady();
    await db.execute(sql`select 1`);
    return Response.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Database unavailable";
    return Response.json({ ok: false, error: message }, { status: 500 });
  }
}
