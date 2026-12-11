/**
 * File-based storage for local development WITHOUT PostgreSQL.
 * Enabled only when DATABASE_URL is not set (see src/db/index.ts).
 * All creations are persisted to data/creations.json.
 *
 * The db object mimics the drizzle query-builder chain closely enough for
 * this app's routes: select().from().where().limit(), insert().values(),
 * update().set().where(), and execute() — everything is awaitable.
 */

import fs from "fs";
import os from "os";
import path from "path";
import { randomBytes } from "crypto";

function getPaths() {
  const cwdData = path.join(/*turbopackIgnore: true*/ process.cwd(), "data");
  try {
    fs.mkdirSync(cwdData, { recursive: true });
    return { dir: cwdData, file: path.join(/*turbopackIgnore: true*/ cwdData, "creations.json") };
  } catch {
    const tmpData = path.join(/*turbopackIgnore: true*/ os.tmpdir(), "bloomly-data");
    fs.mkdirSync(tmpData, { recursive: true });
    return { dir: tmpData, file: path.join(/*turbopackIgnore: true*/ tmpData, "creations.json") };
  }
}

let cache: any[] | null = null;

function load(): any[] {
  try {
    const { file } = getPaths();
    const raw = fs.readFileSync(file, "utf8");
    cache = JSON.parse(raw);
  } catch {
    cache = [];
  }
  return cache as any[];
}

function save(rows: any[]) {
  const { file } = getPaths();
  fs.writeFileSync(file, JSON.stringify(rows, null, 2));
  cache = rows;
}

function getRows(): any[] {
  // Always re-read from disk: Next.js dev re-evaluates modules and multiple
  // workers may interleave, so an in-memory cache can serve stale data.
  return load();
}

const ALPHABET = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function shortId(len = 10) {
  const bytes = randomBytes(len);
  let out = "";
  for (let i = 0; i < len; i++) out += ALPHABET[bytes[i] % ALPHABET.length];
  return out;
}

/** Extract { column, value } from a drizzle `eq(column, value)` expression. */
function parseEq(expr: any): { column: string; value: any } | null {
  try {
    const chunks = expr?.queryChunks || [];
    let colName: string | null = null;
    let val: any = undefined;
    let hasVal = false;
    for (const ch of chunks) {
      if (!ch || typeof ch !== "object") continue;
      // column chunk: an object with a string `name`
      if (typeof ch.name === "string" && !colName) {
        colName = ch.name;
        continue;
      }
      // Param-like chunk: scalar .value (string/number/boolean)
      if ("value" in ch && ch.value !== undefined &&
          (typeof ch.value === "string" || typeof ch.value === "number" || typeof ch.value === "boolean")) {
        if (!hasVal) { val = ch.value; hasVal = true; }
        continue;
      }
      // inline string chunks: ["..."]
      if (Array.isArray(ch.value) && typeof ch.value[0] === "string" &&
          ch.value.length === 1 && ch.value[0] !== " = " && ch.value[0] !== "") {
        if (!hasVal) { val = ch.value[0]; hasVal = true; }
      }
    }
    if (colName && hasVal) return { column: colName, value: val };
  } catch {}
  return null;
}

export class QueryBuilder implements PromiseLike<any> {
  private op: "insert" | "select" | "update";
  private valuesData: any = {};
  private whereFn: ((row: any) => boolean) | null = null;
  private limitN: number | null = null;
  public selectCols: string[] | null = null;

  constructor(op: "insert" | "select" | "update", public table: string) {
    this.op = op;
  }

  from(_table: any) {
    return this;
  }
  values(data: any) {
    this.valuesData = data;
    return this;
  }
  set(data: any) {
    this.valuesData = data;
    return this;
  }
  where(expr: any) {
    if (typeof expr === "function") this.whereFn = expr;
    else {
      const parsed = parseEq(expr);
      if (parsed) {
        const { column, value } = parsed;
        this.whereFn = (row: any) => row[column] === value;
      }
    }
    return this;
  }
  limit(n: number) {
    this.limitN = n;
    return this;
  }

  async execute(): Promise<any> {
    const rows = getRows();
    if (this.op === "insert") {
      const id = this.valuesData.id || shortId();
      const row = { ...this.valuesData, id, createdAt: new Date().toISOString(), views: 0 };
      if (rows.some((r) => r.id === id)) throw new Error("duplicate key");
      rows.push(row);
      save(rows);
      return [{ ...row }];
    }
    if (this.op === "update") {
      let matched = 0;
      for (const row of rows) {
        if (this.whereFn && this.whereFn(row)) {
          Object.assign(row, this.valuesData);
          matched++;
        }
      }
      save(rows);
      return [{ rowCount: matched }];
    }
    let result = rows.slice();
    if (this.whereFn) result = result.filter(this.whereFn);
    if (this.selectCols) {
      const cols = this.selectCols;
      result = result.map((r) => {
        const picked: any = {};
        for (const col of cols) picked[col] = r[col];
        return picked;
      });
    }
    if (this.limitN !== null) result = result.slice(0, this.limitN);
    return result;
  }

  then<TResult1 = any, TResult2 = never>(
    onfulfilled?: ((value: any) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null,
  ): Promise<TResult1 | TResult2> {
    return this.execute().then(onfulfilled as any, onrejected as any);
  }

  catch<TResult = never>(
    onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | null,
  ): Promise<any | TResult> {
    return this.execute().catch(onrejected as any);
  }

  finally(onfinally?: (() => void) | null): Promise<any> {
    return this.execute().finally(onfinally as any);
  }
}

export const db = {
  insert: (_table: any) => new QueryBuilder("insert", "creations"),
  select: (cols?: any) => {
    const qb = new QueryBuilder("select", "creations");
    if (cols) qb.selectCols = Object.keys(cols);
    return qb;
  },
  update: (_table: any) => new QueryBuilder("update", "creations"),
  execute: async (_sql: any) => [{ "?column?": 1 }],
};
