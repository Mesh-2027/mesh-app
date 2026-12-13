import { NextResponse } from "next/server";
import { q1 } from "@/lib/db";

// Runs once a day (see vercel.json). The query keeps the free Supabase database from pausing after 7 idle days.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get("authorization");
  const ua = req.headers.get("user-agent") || "";
  const ok = secret ? auth === `Bearer ${secret}` : ua.startsWith("vercel-cron/");
  if (!ok) return new NextResponse("Unauthorized", { status: 401 });
  await q1("select 1");
  return NextResponse.json({ ok: true });
}
