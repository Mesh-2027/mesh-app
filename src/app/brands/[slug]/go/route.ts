import { NextResponse } from "next/server";
import { getBrandBySlug, getBrandProduct } from "@/lib/data";
import { currentUser, track } from "@/lib/auth";
import { extUrl } from "@/lib/extUrl";
import { instagramUrl } from "@/lib/instagram";

// Outgoing links from a brand profile (Instagram, shop, products). Going through here lets us count the clicks
// for the brand's funnel report, and adds UTM tags so the brand sees the Circuit as a source in its own analytics.
export async function GET(req: Request, ctx: RouteContext<"/brands/[slug]/go">) {
  const { slug } = await ctx.params;
  const b = await getBrandBySlug(slug);
  if (!b) return new NextResponse("Not found", { status: 404 });
  const sp = new URL(req.url).searchParams;
  const to = sp.get("to");
  let target = "";
  let productId: string | undefined;
  if (to === "instagram") target = instagramUrl(b.instagram);
  else if (to === "shop") target = extUrl(b.website);
  else if (to === "product") {
    const p = await getBrandProduct(b.id, sp.get("id") || "");
    target = p?.url || "";
    productId = p?.id;
  }
  if (!target) return NextResponse.redirect(new URL(`/brands/${slug}`, req.url));
  const user = await currentUser();
  await track(user?.id ?? null, "brand_click", { brand: b.slug, to, product: productId });
  if (to !== "instagram") {
    try {
      const u = new URL(target);
      if (!u.searchParams.has("utm_source")) {
        u.searchParams.set("utm_source", "munich-circuit");
        u.searchParams.set("utm_medium", "app");
        u.searchParams.set("utm_campaign", "brand-profile");
      }
      target = u.href;
    } catch {}
  }
  return NextResponse.redirect(target, 302);
}
