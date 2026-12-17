import { NextResponse, type NextRequest } from "next/server";

// Design preview: /theme?t=club|night|pop sets a cookie, /theme?t=off goes back to the current design.
export function GET(req: NextRequest) {
  const t = req.nextUrl.searchParams.get("t") || "";
  const next = req.nextUrl.searchParams.get("next") || "/";
  const res = NextResponse.redirect(new URL(next.startsWith("/") ? next : "/", req.url));
  if (["club", "night", "pop"].includes(t)) res.cookies.set("mc_theme", t, { maxAge: 60 * 60 * 24 * 30, path: "/", sameSite: "lax" });
  else res.cookies.delete("mc_theme");
  return res;
}
