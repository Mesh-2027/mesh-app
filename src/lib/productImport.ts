import "server-only";
import { toDataUrl } from "./images";

// Pulls product data straight from a brand's online shop, so nobody has to type names, prices or photos.
// 1. Shopify shops: /products/<handle>.json and /products.json are public, so we read those.
// 2. Any other shop: product pages carry structured data for Google (JSON-LD "Product") or
//    Open Graph tags for social previews. We read name, image, price and availability from there.

export type ShopProduct = {
  name: string;
  price: number | null;
  currency: string;
  url: string;
  imageUrl: string;
  available: boolean;
  source: "shopify" | "link";
};

// A normal browser user agent: many shops (Cloudflare etc.) block requests that look like bots.
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
let lastStatus = "";

// Only public web addresses: no local or internal hosts (the server fetches whatever is pasted here).
export function safeUrl(raw: string): URL | null {
  let s = raw.trim();
  if (!s) return null;
  if (!/^https?:\/\//i.test(s)) s = `https://${s}`;
  try {
    const u = new URL(s);
    if (!/^https?:$/.test(u.protocol)) return null;
    const h = u.hostname.toLowerCase();
    const local = h === "localhost" || h.endsWith(".local") || h.endsWith(".internal") || /^(127\.|10\.|192\.168\.|169\.254\.|0\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h) || h.includes(":");
    if (local && process.env.NODE_ENV === "production" && !process.env.ALLOW_LOCAL_FETCH) return null;
    return u;
  } catch {
    return null;
  }
}

async function get(url: string, accept = "text/html,application/json"): Promise<Response | null> {
  try {
    const r = await fetch(url, { headers: { "User-Agent": UA, Accept: accept, "Accept-Language": "de-DE,de;q=0.9,en;q=0.8" }, redirect: "follow", signal: AbortSignal.timeout(10_000), cache: "no-store" });
    if (!r.ok) lastStatus = `HTTP ${r.status}`;
    return r.ok ? r : null;
  } catch (e) {
    lastStatus = e instanceof Error && e.name === "TimeoutError" ? "Zeitüberschreitung" : "nicht erreichbar";
    return null;
  }
}

const num = (v: unknown): number | null => {
  if (v == null || v === "") return null;
  const n = typeof v === "number" ? v : parseFloat(String(v).replace(/\s/g, "").replace(/,(\d{1,2})$/, ".$1").replace(/[^\d.]/g, ""));
  return Number.isFinite(n) ? n : null;
};

// Shopify image URLs accept a width parameter; a smaller file loads faster.
const shopifyImg = (src: string) => (src && src.includes("cdn.shopify") ? `${src}${src.includes("?") ? "&" : "?"}width=800` : src);

type ShopifyVariant = { price?: string; available?: boolean };
type ShopifyProduct = { title?: string; handle?: string; images?: { src?: string }[]; image?: { src?: string } | null; variants?: ShopifyVariant[] };

function fromShopify(p: ShopifyProduct, origin: string): ShopProduct | null {
  if (!p?.title || !p.handle) return null;
  const variants = p.variants || [];
  const prices = variants.map((v) => num(v.price)).filter((n): n is number => n != null);
  const img = p.images?.[0]?.src || p.image?.src || "";
  return {
    name: p.title,
    price: prices.length ? Math.min(...prices) : null,
    currency: "EUR",
    url: `${origin}/products/${p.handle}`,
    imageUrl: shopifyImg(img.startsWith("//") ? `https:${img}` : img),
    // /products.json lists "available" per variant; /products/x.json does not, so treat missing as available.
    available: variants.length === 0 || variants.some((v) => v.available !== false),
    source: "shopify",
  };
}

// Lists a Shopify shop's products (first 250). Returns null if the shop isn't on Shopify or blocks us.
export async function listShopifyProducts(domain: string): Promise<ShopProduct[] | null> {
  const u = safeUrl(domain);
  if (!u) return null;
  const r = await get(`${u.origin}/products.json?limit=250`, "application/json");
  if (!r) return null;
  try {
    const data = (await r.json()) as { products?: ShopifyProduct[] };
    if (!Array.isArray(data.products)) return null;
    return data.products.map((p) => fromShopify(p, u.origin)).filter((p): p is ShopProduct => !!p);
  } catch {
    return null;
  }
}

function attr(html: string, prop: string): string {
  const re = new RegExp(`<meta[^>]+(?:property|name|itemprop)=["']${prop.replace(/[.:]/g, "\\$&")}["'][^>]*>`, "i");
  const tag = html.match(re)?.[0];
  return decode(tag?.match(/content=["']([^"']*)["']/i)?.[1] || "");
}

function decode(s: string) {
  return s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).trim();
}

type Json = Record<string, unknown>;
function findProduct(node: unknown): Json | null {
  if (!node || typeof node !== "object") return null;
  if (Array.isArray(node)) {
    for (const n of node) {
      const f = findProduct(n);
      if (f) return f;
    }
    return null;
  }
  const o = node as Json;
  const type = o["@type"];
  if (type === "Product" || type === "ProductGroup" || (Array.isArray(type) && (type.includes("Product") || type.includes("ProductGroup")))) return o;
  return findProduct(o["@graph"]) || findProduct(o.mainEntity);
}

function imageOf(v: unknown): string {
  if (!v) return "";
  if (typeof v === "string") return v;
  if (Array.isArray(v)) return imageOf(v[0]);
  if (typeof v === "object") return String((v as Json).url || (v as Json).contentUrl || "");
  return "";
}

function fromJsonLd(html: string, pageUrl: string): ShopProduct | null {
  const blocks = html.match(/<script[^>]+type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi) || [];
  for (const b of blocks) {
    let data: unknown;
    try {
      data = JSON.parse(b.replace(/^<script[^>]*>/i, "").replace(/<\/script>$/i, "").trim());
    } catch {
      continue;
    }
    const p = findProduct(data);
    if (!p || !p.name) continue;
    const variants = Array.isArray(p.hasVariant) ? (p.hasVariant as Json[]) : [];
    const offersRaw = p.offers ?? variants.map((v) => v.offers).flat();
    const offers = (Array.isArray(offersRaw) ? offersRaw : [offersRaw]).filter(Boolean) as Json[];
    const prices = offers.map((o) => num(o.price ?? o.lowPrice)).filter((n): n is number => n != null);
    const avail = offers.map((o) => String(o.availability || ""));
    return {
      name: decode(String(p.name)),
      price: prices.length ? Math.min(...prices) : null,
      currency: String(offers[0]?.priceCurrency || "EUR"),
      url: pageUrl,
      imageUrl: new URL(imageOf(p.image) || imageOf(variants[0]?.image) || attr(html, "og:image") || "", pageUrl).href,
      available: avail.length === 0 || avail.some((a) => !/OutOfStock|SoldOut|Discontinued/i.test(a)),
      source: "link",
    };
  }
  return null;
}

function fromOpenGraph(html: string, pageUrl: string): ShopProduct | null {
  const name = attr(html, "og:title") || decode(html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] || "");
  if (!name) return null;
  const img = attr(html, "og:image");
  const avail = attr(html, "product:availability") || attr(html, "og:availability");
  return {
    name,
    price: num(attr(html, "product:price:amount") || attr(html, "og:price:amount")),
    currency: attr(html, "product:price:currency") || attr(html, "og:price:currency") || "EUR",
    url: pageUrl,
    imageUrl: img ? new URL(img, pageUrl).href : "",
    available: !/out ?of ?stock|oos|sold/i.test(avail),
    source: "link",
  };
}

// Reads one product from its product page link.
export async function productFromUrl(raw: string): Promise<ShopProduct | null> {
  return (await lookupProduct(raw)).product ?? null;
}

// Same, but also says why it didn't work (shown in the admin).
export async function lookupProduct(raw: string): Promise<{ product?: ShopProduct; reason?: string }> {
  lastStatus = "";
  const u = safeUrl(raw);
  if (!u) return { reason: "Das ist kein gültiger Link." };
  const p = await readProduct(u);
  if (p) return { product: p };
  return {
    reason: lastStatus === "HTTP 404"
      ? "Diese Seite gibt es im Shop nicht (404). Ist der Link vollständig?"
      : lastStatus
      ? `Der Shop hat den Abruf abgelehnt (${lastStatus}). Manche Shops blocken automatische Abrufe.`
      : "Auf der Seite habe ich keine Produktdaten gefunden. Ist es der Link zu einer einzelnen Produktseite?",
  };
}

async function readProduct(u: URL): Promise<ShopProduct | null> {
  u.hash = "";
  // Shopify: /products/<handle> (optionally under /collections/x/ or a language prefix).
  const handle = u.pathname.match(/\/products\/([^/?#.]+)/)?.[1];
  if (handle) {
    // .js includes stock ("available"); prices there are in cents.
    const js = await get(`${u.origin}/products/${handle}.js`, "application/json");
    if (js) {
      try {
        const d = (await js.json()) as { title?: string; handle?: string; available?: boolean; featured_image?: string; variants?: { price?: number; available?: boolean }[] };
        if (d.title && d.handle) {
          const prices = (d.variants || []).map((v) => (typeof v.price === "number" ? v.price / 100 : null)).filter((n): n is number => n != null);
          const img = d.featured_image || "";
          return {
            name: d.title,
            price: prices.length ? Math.min(...prices) : null,
            currency: "EUR",
            url: `${u.origin}/products/${d.handle}`,
            imageUrl: shopifyImg(img.startsWith("//") ? `https:${img}` : img),
            available: d.available !== false,
            source: "shopify",
          };
        }
      } catch {}
    }
    const r = await get(`${u.origin}/products/${handle}.json`, "application/json");
    if (r) {
      try {
        const data = (await r.json()) as { product?: ShopifyProduct };
        const p = data.product && fromShopify(data.product, u.origin);
        if (p) return p;
      } catch {}
    }
  }
  lastStatus = ""; // only the product page's own status matters for the message
  const r = await get(u.href);
  if (!r) return null;
  const html = (await r.text()).slice(0, 3_000_000);
  const pageUrl = r.url || u.href;
  return fromJsonLd(html, pageUrl) || fromOpenGraph(html, pageUrl);
}

// Downloads a product photo and stores a small copy, so the profile still works if the shop moves its images.
export async function copyImage(imageUrl: string): Promise<string | null> {
  const u = imageUrl && safeUrl(imageUrl);
  if (!u) return null;
  const r = await get(u.href, "image/*");
  if (!r) return null;
  const type = r.headers.get("content-type")?.split(";")[0] || "image/jpeg";
  if (!type.startsWith("image/")) return null;
  const buf = Buffer.from(await r.arrayBuffer());
  if (buf.length > 8_000_000) return null;
  return toDataUrl(buf, type, 700, 400_000);
}
