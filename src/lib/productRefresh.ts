import "server-only";
import { q } from "./db";
import { copyImage, productFromUrl } from "./productImport";

// Re-reads price and availability of imported products from the shops. Sold-out products are hidden
// from the profile (available = false) and come back on their own once they're in stock again.
// If a shop can't be reached, the product is left as it was.
export async function refreshProducts(brandId?: string) {
  const rows = await q<{ id: string; url: string; has_image: boolean }>(
    `select id, url, (image is not null) as has_image from brand_products
     where source <> 'manual' and url <> '' ${brandId ? "and brand_id = $1" : ""}
     order by refreshed_at nulls first limit 200`,
    brandId ? [brandId] : [],
  );
  let updated = 0;
  const started = Date.now();
  for (let i = 0; i < rows.length; i += 4) {
    if (Date.now() - started > 45_000) break;
    await Promise.all(
      rows.slice(i, i + 4).map(async (r) => {
        const p = await productFromUrl(r.url);
        if (!p) return;
        const image = r.has_image ? null : await copyImage(p.imageUrl);
        await q(
          `update brand_products set price = $2, currency = $3, available = $4, refreshed_at = now(),
             image = coalesce($5, image), image_url = case when $6 <> '' then $6 else image_url end where id = $1`,
          [r.id, p.price, p.currency, p.available, image, p.imageUrl],
        );
        updated++;
      }),
    );
  }
  return { checked: rows.length, updated };
}
