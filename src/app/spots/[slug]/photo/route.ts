import { NextResponse } from "next/server";
import { getStudioPhoto } from "@/lib/data";

export async function GET(_req: Request, ctx: RouteContext<"/spots/[slug]/photo">) {
  const { slug } = await ctx.params;
  const photo = await getStudioPhoto(slug);
  const m = photo?.match(/^data:([^;]+);base64,(.*)$/);
  if (!m) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(new Uint8Array(Buffer.from(m[2], "base64")), {
    headers: { "Content-Type": m[1], "Cache-Control": "public, max-age=300, stale-while-revalidate=86400" },
  });
}
