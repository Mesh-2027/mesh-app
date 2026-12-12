import "server-only";
import { createHash } from "crypto";
import { SCHEMA, SEED } from "./schema";

// One tiny query helper for both modes:
// - DATABASE_URL set  -> real Postgres (Supabase) via postgres.js
// - DATABASE_URL unset -> embedded Postgres (PGlite) stored in ./.data, with seed data
type Row = Record<string, unknown>;
type Runner = {
  query: (text: string, params: unknown[]) => Promise<Row[]>;
  exec: (text: string) => Promise<void>;
};

// Changes whenever SCHEMA or SEED change, so the DDL only runs once per new version.
const SCHEMA_VERSION = createHash("sha256").update(SCHEMA + SEED).digest("hex").slice(0, 16);

type Pool = import("pg").Pool;

// Runs the schema DDL only when it changed. ALTER TABLE takes table-wide locks, so it should not run on
// every serverless cold start. The timeouts make sure it can never hold up normal queries for long.
async function migrate(pool: Pool) {
  const c = await pool.connect();
  try {
    await c.query("begin");
    await c.query("set local lock_timeout = '5s'");
    await c.query("set local statement_timeout = '30s'");
    await c.query("select pg_advisory_xact_lock(4242001)");
    await c.query("create table if not exists app_meta (key text primary key, value text not null)");
    const cur = await c.query("select value from app_meta where key = 'schema_version'");
    if (cur.rows[0]?.value !== SCHEMA_VERSION) {
      await c.query(SCHEMA);
      await c.query("alter table app_meta enable row level security");
      const n = (await c.query("select count(*)::int as n from studios")).rows[0].n;
      if (n === 0 && process.env.SEED_SAMPLE_DATA !== "false") await c.query(SEED);
      await c.query(
        "insert into app_meta (key, value) values ('schema_version', $1) on conflict (key) do update set value = excluded.value",
        [SCHEMA_VERSION],
      );
    }
    await c.query("commit");
  } catch (e) {
    await c.query("rollback").catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}

const g = globalThis as unknown as { __mcRunner?: Promise<Runner> };

export const usingLocalDb = !process.env.DATABASE_URL;

async function createRunner(): Promise<Runner> {
  if (process.env.DATABASE_URL) {
    // node-postgres: one query per connection at a time (no pipelining), which is what Supabase's
    // transaction pooler (Supavisor, port 6543) expects. Plain queries only, no prepared statements.
    const { Pool } = await import("pg");
    const local = /localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL);
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL.replace(/[?&]sslmode=[^&]*/, ""),
      ssl: local ? false : { rejectUnauthorized: false },
      max: 3,
      idleTimeoutMillis: 5_000,
      connectionTimeoutMillis: 10_000,
      query_timeout: 20_000,
    });
    pool.on("error", (e) => console.error("db pool error", e.message));
    if (process.env.VERCEL) {
      // Closes idle connections before Vercel suspends the function, so no dead connection is reused.
      const { attachDatabasePool } = await import("@vercel/functions");
      attachDatabasePool(pool);
    }
    try {
      await migrate(pool);
    } catch (e) {
      // Never block the app on the schema check: the tables exist after the first start.
      console.error("schema check skipped", e);
    }
    return {
      query: async (text, params) => (await pool.query(text, params)).rows,
      exec: async (text) => {
        await pool.query(text);
      },
    };
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const { mkdirSync } = await import("fs");
  mkdirSync("./.data", { recursive: true });
  const db = new PGlite("./.data/pglite");
  await db.waitReady;
  await db.exec(SCHEMA);
  const res = await db.query<{ n: number }>("select count(*)::int as n from studios");
  if (res.rows[0].n === 0) await db.exec(SEED);
  return {
    query: async (text, params) => (await db.query<Row>(text, params)).rows,
    exec: async (text) => {
      await db.exec(text);
    },
  };
}

function runner() {
  if (!g.__mcRunner) {
    g.__mcRunner = createRunner().catch((e) => {
      g.__mcRunner = undefined;
      throw e;
    });
  }
  return g.__mcRunner;
}

export async function q<T = Row>(text: string, params: unknown[] = []): Promise<T[]> {
  const r = await runner();
  return (await r.query(text, params)) as T[];
}

export async function q1<T = Row>(text: string, params: unknown[] = []): Promise<T | undefined> {
  const rows = await q<T>(text, params);
  return rows[0];
}
