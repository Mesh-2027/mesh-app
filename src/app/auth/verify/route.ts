import { NextResponse, type NextRequest } from "next/server";
import { consumeLoginToken, startSession, track } from "@/lib/auth";
import { safeNext } from "@/lib/url";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token") || "";
  const row = token ? await consumeLoginToken(token) : undefined;
  if (!row) return NextResponse.redirect(new URL("/login?error=invalid", req.url));
  await startSession(row.profile_id);
  await track(row.profile_id, "login");
  return NextResponse.redirect(new URL(safeNext(row.next_path), req.url));
}
