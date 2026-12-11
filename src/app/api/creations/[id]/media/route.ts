import { creations, db, ensureDbReady } from "@/db";
import { eq } from "drizzle-orm";
import { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

const MAX_RANGE_CHUNK = 1024 * 1024; // 1MB chunks keep serverless responses well below Netlify/Lambda 6MB limit

function normalizeAudioMime(mime: string): string {
  const lower = mime.toLowerCase();
  if (lower === "audio/mp3" || lower === "audio/x-mp3" || lower === "audio/x-mpeg" || lower === "audio/mpeg3") {
    return "audio/mpeg";
  }
  return mime;
}

function decodeDataUrl(dataUrl: string): { mime: string; bytes: Buffer } | null {
  const comma = dataUrl.indexOf(",");
  if (comma === -1 || !dataUrl.startsWith("data:")) return null;
  const meta = dataUrl.slice(5, comma);
  const payload = dataUrl.slice(comma + 1);
  const parts = meta.split(";");
  const rawMime = parts[0] || "application/octet-stream";
  const isBase64 = parts.slice(1).some((p) => p.trim().toLowerCase() === "base64");
  const bytes = isBase64 ? Buffer.from(payload, "base64") : Buffer.from(decodeURIComponent(payload), "utf8");
  return { mime: normalizeAudioMime(rawMime), bytes };
}

/** Streams a stored photo or the music track for a creation. */
export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  await ensureDbReady();
  const { id } = await ctx.params;
  const type = req.nextUrl.searchParams.get("type");
  const index = Number(req.nextUrl.searchParams.get("i") || 0);

  let src: string | null = null;
  if (type === "music") {
    const rows = await db
      .select({ music: creations.music })
      .from(creations)
      .where(eq(creations.id, id))
      .limit(1);
    src = rows[0]?.music || null;
  } else if (type === "photo") {
    const rows = await db
      .select({ photos: creations.photos })
      .from(creations)
      .where(eq(creations.id, id))
      .limit(1);
    const photos = Array.isArray(rows[0]?.photos) ? (rows[0].photos as string[]) : [];
    src = photos[index] || null;
  }

  if (!src) return new Response("Not found", { status: 404 });
  const decoded = decodeDataUrl(src);
  if (!decoded) return new Response("Bad media", { status: 500 });

  const total = decoded.bytes.byteLength;
  const body = new Uint8Array(decoded.bytes);
  const headers: Record<string, string> = {
    "Content-Type": decoded.mime,
    "Content-Length": String(total),
    "Cache-Control": "public, max-age=3600, no-transform",
    "Accept-Ranges": "bytes",
    Vary: "Range",
  };

  // Range support (1MB max per open-ended chunk) so <audio> streams reliably on mobile & Netlify.
  const range = req.headers.get("range");
  if (range && total > 0) {
    const m = /bytes=(\d*)-(\d*)/.exec(range);
    if (m) {
      let start: number;
      let end: number;
      if (m[1] === "" && m[2] !== "") {
        const suffix = parseInt(m[2], 10);
        start = Math.max(0, total - suffix);
        end = total - 1;
      } else {
        start = m[1] ? parseInt(m[1], 10) : 0;
        end = m[2] ? Math.min(parseInt(m[2], 10), total - 1) : Math.min(start + MAX_RANGE_CHUNK - 1, total - 1);
      }
      if (start <= end && start < total) {
        const chunk = body.slice(start, end + 1);
        return new Response(chunk, {
          status: 206,
          headers: {
            ...headers,
            "Content-Length": String(chunk.byteLength),
            "Content-Range": `bytes ${start}-${end}/${total}`,
          },
        });
      }
      return new Response("Requested Range Not Satisfiable", {
        status: 416,
        headers: { "Content-Range": `bytes */${total}` },
      });
    }
  }
  return new Response(body, { headers });
}
