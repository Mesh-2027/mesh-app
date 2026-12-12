import "server-only";
import { SCHEMA, SEED } from "./schema";

// One tiny query helper for both modes:
// - DATABASE_URL set  -> real Postgres (Supabase) via postgres.js
// - DATABASE_URL unset -> embedded Postgres (PGlite) stored in ./.data, with seed data
type Row = Record<string, unknown>;
type Runner = {
  query: (text: string, params: unknown[]) => Promise<Row[]>;
  exec: (text: string) => Promise<void>;
};

const g = globalThis as unknown as { __mcRunner?: Promise<Runner> };

export const usingLocalDb = !process.env.DATABASE_URL;

async function createRunner(): Promise<Runner> {
  if (process.env.DATABASE_URL) {
    const postgres = (await import("postgres")).default;
    const sql = postgres(process.env.DATABASE_URL, {
      prepare: false, // required for Supabase's connection pooler
      max: 3,
      idle_timeout: 20,
      ssl: process.env.DATABASE_URL.includes("localhost") ? false : "require",
    });
    const runner: Runner = {
      query: async (text, params) => (await sql.unsafe(text, params as never[])) as unknown as Row[],
      exec: async (text) => {
        await sql.unsafe(text);
      },
    };
    await sql.begin(async (tx) => {
      await tx.unsafe("select pg_advisory_xact_lock(4242001)");
      await tx.unsafe(SCHEMA);
      const [{ n }] = await tx.unsafe("select count(*)::int as n from studios");
      if (n === 0 && process.env.SEED_SAMPLE_DATA !== "false") await tx.unsafe(SEED);
    });
    return runner;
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
