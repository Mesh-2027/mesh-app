import { getBrandMediaImage } from "@/lib/data";
import { dataUrlResponse } from "@/lib/images";

export async function GET(_req: Request, ctx: RouteContext<"/brands/[slug]/media/[id]">) {
  const { slug, id } = await ctx.params;
  return dataUrlResponse(await getBrandMediaImage(slug, id));
}
