import { NextResponse, type NextRequest } from "next/server";

// Remembers ?ref=... (studio / brand referral links) for 30 days so the sign-up can be attributed.
export function proxy(request: NextRequest) {
  const ref = request.nextUrl.searchParams.get("ref");
  const res = NextResponse.next();
  if (ref && /^[a-z0-9-]{1,80}$/i.test(ref) && !request.cookies.get("mc_ref")) {
    res.cookies.set("mc_ref", ref.toLowerCase(), { maxAge: 60 * 60 * 24 * 30, path: "/", sameSite: "lax" });
  }
  return res;
}

export const config = {
  matcher: ["/((?!_next|favicon|api|admin).*)"],
};
