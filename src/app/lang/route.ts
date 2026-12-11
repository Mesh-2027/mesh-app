import { NextResponse, type NextRequest } from "next/server";

export function GET(req: NextRequest) {
  const l = req.nextUrl.searchParams.get("l") === "en" ? "en" : "de";
  const back = req.headers.get("referer");
  let target = "/";
  try {
    if (back) {
      const u = new URL(back);
      if (u.host === req.nextUrl.host) target = u.pathname + u.search;
    }
  } catch {}
  const res = NextResponse.redirect(new URL(target, req.url));
  res.cookies.set("lang", l, { maxAge: 60 * 60 * 24 * 365, path: "/", sameSite: "lax" });
  return res;
}
