import { NextResponse } from "next/server";
import { getStudioLogo } from "@/lib/data";

export async function GET(_req: Request, ctx: RouteContext<"/spots/[slug]/logo">) {
  const { slug } = await ctx.params;
  const logo = await getStudioLogo(slug);
  const m = logo?.match(/^data:([^;]+);base64,(.*)$/);
  if (!m) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(new Uint8Array(Buffer.from(m[2], "base64")), {
    headers: { "Content-Type": m[1], "Cache-Control": "public, max-age=300, stale-while-revalidate=86400" },
  });
}
