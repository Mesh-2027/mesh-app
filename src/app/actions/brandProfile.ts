"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { q, q1 } from "@/lib/db";
import { formImage } from "@/lib/images";
import { copyImage, listShopifyProducts, lookupProduct, type ShopProduct } from "@/lib/productImport";
import { refreshProducts } from "@/lib/productRefresh";
import { extUrl } from "@/lib/extUrl";

const MAX_PHOTOS = 12;
const MAX_PRODUCTS = 12;
const s = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const back = (id: string, params: string) => `/admin/brands/${id}?${params}`;

async function brandId(form: FormData) {
  await requireAdmin();
  const id = s(form, "brand_id");
  const b = await q1<{ id: string }>("select id from brands where id = $1", [id]);
  if (!b) redirect("/admin/brands");
  return b.id;
}

function done(id: string, params: string): never {
  revalidatePath("/brands", "layout");
  redirect(back(id, params));
}

// Gallery: one photo per call (the browser shrinks it first and uploads the photos one by one).
export async function uploadBrandPhoto(form: FormData): Promise<{ ok: boolean }> {
  await requireAdmin();
  const id = s(form, "brand_id");
  const have = (await q1<{ n: number }>("select count(*)::int as n from brand_media where brand_id = $1 and kind = 'photo'", [id]))?.n ?? MAX_PHOTOS;
  if (have >= MAX_PHOTOS) return { ok: false };
  let img: string | null = null;
  try {
    img = await formImage(form.get("photo"), 1600);
  } catch (e) {
    console.error("gallery upload failed", e);
  }
  if (!img) return { ok: false };
  await q("insert into brand_media (brand_id, kind, image, position) values ($1, 'photo', $2, $3)", [id, img, have]);
  revalidatePath("/brands", "layout");
  return { ok: true };
}

export async function deleteBrandMedia(form: FormData) {
  const id = await brandId(form);
  await q("delete from brand_media where id = $1 and brand_id = $2", [s(form, "id"), id]);
  done(id, "msg=photodel#gallery");
}

// Moves a photo or product one place up or down.
export async function moveBrandItem(form: FormData) {
  const id = await brandId(form);
  const table = s(form, "table") === "products" ? "brand_products" : "brand_media";
  const extra = table === "brand_media" ? "and kind = 'photo'" : "";
  const rows = await q<{ id: string }>(`select id from ${table} where brand_id = $1 ${extra} order by position, created_at`, [id]);
  const i = rows.findIndex((r) => r.id === s(form, "id"));
  const j = s(form, "dir") === "up" ? i - 1 : i + 1;
  if (i >= 0 && j >= 0 && j < rows.length) [rows[i], rows[j]] = [rows[j], rows[i]];
  for (let k = 0; k < rows.length; k++) await q(`update ${table} set position = $2 where id = $1`, [rows[k].id, k]);
  done(id, `#${table === "brand_products" ? "products" : "gallery"}`);
}

async function insertProduct(id: string, p: ShopProduct) {
  const n = (await q1<{ n: number }>("select count(*)::int as n from brand_products where brand_id = $1", [id]))!.n;
  if (n >= MAX_PRODUCTS) return "full";
  const dup = await q1("select 1 from brand_products where brand_id = $1 and url = $2", [id, p.url]);
  if (dup) return "dup";
  const image = await copyImage(p.imageUrl);
  await q(
    `insert into brand_products (brand_id, name, price, currency, url, image, image_url, source, available, position, refreshed_at)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10, now())`,
    [id, p.name.slice(0, 140), p.price, p.currency || "EUR", p.url, image, p.imageUrl, p.source, p.available, n],
  );
  return "ok";
}

// Paste a product page link: name, photo, price and stock come straight from the shop.
// Returns a message for the form instead of redirecting, so the result shows right under the field.
export async function addProductFromUrl(brandIdRaw: string, url: string): Promise<{ ok: boolean; message: string }> {
  await requireAdmin();
  const b = await q1<{ id: string }>("select id from brands where id = $1", [brandIdRaw]);
  if (!b) return { ok: false, message: "Brand nicht gefunden." };
  const { product, reason } = await lookupProduct(url);
  if (!product) {
    console.error("product import failed", url, reason);
    return { ok: false, message: `${reason} Trag das Produkt sonst unten von Hand ein.` };
  }
  const r = await insertProduct(b.id, product);
  if (r === "full") return { ok: false, message: "Maximal 12 Produkte pro Brand." };
  if (r === "dup") return { ok: false, message: "Dieses Produkt ist schon drin." };
  revalidatePath("/brands", "layout");
  revalidatePath(`/admin/brands/${b.id}`);
  return { ok: true, message: `Hinzugefügt: ${product.name}` };
}

// Shopify: add the products ticked in the list.
export async function importShopifyProducts(form: FormData) {
  const id = await brandId(form);
  const domain = s(form, "domain");
  const picked = new Set(form.getAll("pick").map(String));
  const list = await listShopifyProducts(domain);
  if (!list) done(id, "error=shop#products");
  await q("update brands set shop_domain = $2 where id = $1", [id, domain]);
  let added = 0;
  for (const p of list.filter((x) => picked.has(x.url))) {
    const r = await insertProduct(id, p);
    if (r === "full") break;
    if (r === "ok") added++;
  }
  done(id, `msg=imported-${added}#products`);
}

// Fallback for shops that block automatic reading: enter the product by hand.
export async function addProductManual(form: FormData) {
  const id = await brandId(form);
  const name = s(form, "name");
  if (!name) done(id, "error=name#products");
  let image: string | null;
  try {
    image = await formImage(form.get("image"), 700);
  } catch {
    done(id, "error=photo#products");
  }
  const n = (await q1<{ n: number }>("select count(*)::int as n from brand_products where brand_id = $1", [id]))!.n;
  if (n >= MAX_PRODUCTS) done(id, "error=full#products");
  const price = parseFloat(s(form, "price").replace(",", "."));
  await q(
    `insert into brand_products (brand_id, name, price, url, image, source, position) values ($1,$2,$3,$4,$5,'manual',$6)`,
    [id, name.slice(0, 140), Number.isFinite(price) ? price : null, s(form, "url") ? extUrl(s(form, "url")) : "", image, n],
  );
  done(id, "msg=product#products");
}

export async function deleteProduct(form: FormData) {
  const id = await brandId(form);
  await q("delete from brand_products where id = $1 and brand_id = $2", [s(form, "id"), id]);
  done(id, "msg=deleted#products");
}

export async function refreshBrandProducts(form: FormData) {
  const id = await brandId(form);
  const r = await refreshProducts(id);
  done(id, `msg=refreshed-${r.updated}-${r.checked}#products`);
}
