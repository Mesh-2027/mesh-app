import { NextResponse, type NextRequest } from "next/server";

// Design preview: /theme?t=club|night|pop sets the look, /theme?p=lime|coral|violet the colours.
// t=off / p=off go back to the current design.
export function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const next = sp.get("next") || "/";
  const res = NextResponse.redirect(new URL(next.startsWith("/") ? next : "/", req.url));
  const opts = { maxAge: 60 * 60 * 24 * 30, path: "/", sameSite: "lax" as const };
  const t = sp.get("t");
  if (t !== null) {
    if (["club", "night", "pop"].includes(t)) res.cookies.set("mc_theme", t, opts);
    else res.cookies.delete("mc_theme");
  }
  const p = sp.get("p");
  if (p !== null) {
    if (["lime", "coral", "violet", "blue", "zero"].includes(p)) res.cookies.set("mc_palette", p, opts);
    else res.cookies.delete("mc_palette");
  }
  return res;
}
