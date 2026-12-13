/* eslint-disable @next/next/no-img-element */
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBrand, listBrandMedia, listBrandProducts } from "@/lib/data";
import { saveBrand } from "@/app/actions/admin";
import {
  addBrandPhotos, addProductFromUrl, addProductManual, deleteBrandMedia, deleteProduct,
  importShopifyProducts, moveBrandItem, refreshBrandProducts,
} from "@/app/actions/brandProfile";
import { listShopifyProducts } from "@/lib/productImport";
import { BrandMark } from "@/components/BrandMark";
import { ToggleActive } from "@/components/ToggleActive";
import { DeleteEntity } from "@/components/DeleteEntity";

export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  name: "Please enter a name.",
  logo: "The logo is too large (max 400 KB). PNG or SVG with a transparent background works best.",
  cover: "Das Titelbild konnte nicht gespeichert werden (max. 4 MB, JPG/PNG/WebP).",
  photo: "Ein Foto konnte nicht gespeichert werden (max. 4 MB pro Upload, JPG/PNG/WebP).",
  url: "Das ist kein gültiger Link.",
  fetch: "Aus diesem Link konnte ich kein Produkt lesen. Manche Shops blocken automatische Abrufe. Trag das Produkt dann unten von Hand ein.",
  shop: "Das scheint kein Shopify-Shop zu sein (oder er blockt den Abruf). Füge die Produkte dann einzeln per Link hinzu.",
  full: "Maximal 12 Produkte pro Brand.",
  dup: "Dieses Produkt ist schon drin.",
};

function message(msg: string) {
  if (msg === "product") return "Produkt hinzugefügt.";
  if (msg === "deleted") return "Gelöscht.";
  let m = msg.match(/^photos-(\d+)$/);
  if (m) return `${m[1]} Foto(s) hinzugefügt.`;
  m = msg.match(/^imported-(\d+)$/);
  if (m) return `${m[1]} Produkt(e) importiert.`;
  m = msg.match(/^refreshed-(\d+)-(\d+)$/);
  if (m) return `${m[1]} von ${m[2]} Produkten aktualisiert.`;
  return "";
}

export default async function BrandEdit({ params, searchParams }: PageProps<"/admin/brands/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const b = id === "new" ? null : await getBrand(id);
  if (id !== "new" && !b) notFound();
  const [media, products] = b ? await Promise.all([listBrandMedia(b.id), listBrandProducts(b.id)]) : [[], []];
  const cover = media.find((m) => m.kind === "cover");
  const photos = media.filter((m) => m.kind === "photo");
  const shopQuery = typeof sp.shop === "string" ? sp.shop : "";
  const shopList = b && shopQuery ? await listShopifyProducts(shopQuery) : null;
  const have = new Set(products.map((p) => p.url));
  const err = typeof sp.error === "string" ? ERRORS[sp.error] : "";
  const msg = typeof sp.msg === "string" ? message(sp.msg) : "";
  const price = (v: string | null) => (v == null ? "" : `${Number(v).toFixed(2).replace(".", ",")} €`);

  return (
    <div className="max-w-xl">
      <Link href="/admin/brands" className="text-sm underline">← Brands</Link>
      <div className="mt-2 mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">{b ? `Edit ${b.name}` : "Add brand"}{b && !b.active && <span className="ml-2 rounded bg-neutral-200 px-2 py-0.5 align-middle text-xs font-normal">inactive</span>}</h1>
        <div className="flex gap-2">
          {b && <Link href={`/brands/${b.slug}`} target="_blank" className="btn-outline btn-sm">Profil ansehen ↗</Link>}
          {b && <ToggleActive kind="brand" id={b.id} active={b.active} back={`/admin/brands/${b.id}`} />}
        </div>
      </div>
      {b && <p className="-mt-3 mb-5 text-xs text-neutral-500">Deaktivieren hides the brand and switches off all its challenges. Aktivieren switches them back on.</p>}
      {sp.saved && <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">Gespeichert.</p>}
      {msg && <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">{msg}</p>}
      {err && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{err}</p>}

      <form id="profile" action={saveBrand} className="space-y-4">
        <input type="hidden" name="id" value={b?.id || ""} />
        <div><label className="label">Name</label><input className="input" name="name" defaultValue={b?.name} required /></div>
        <div><label className="label">Website / Shop</label><input className="input" name="website" defaultValue={b?.website} placeholder="https://" /></div>
        <div><label className="label">Instagram</label><input className="input" name="instagram" defaultValue={b?.instagram ? `@${b.instagram}` : ""} placeholder="@brandname oder Link" /></div>
        <div>
          <label className="label">Kurz-Bio (DE), eine Zeile unter dem Namen</label>
          <input className="input" name="tagline_de" maxLength={90} defaultValue={b?.tagline_de} placeholder="z. B. Zuckerfreie Elektrolyt-Drinks aus München" />
        </div>
        <div><label className="label">Kurz-Bio (EN, optional)</label><input className="input" name="tagline_en" maxLength={90} defaultValue={b?.tagline_en} /></div>
        <div>
          <label className="label">Story (DE): Tab &quot;Story&quot; im Profil und &quot;Über&quot; auf der Challenge-Seite</label>
          <textarea className="input" rows={5} name="about_de" defaultValue={b?.about_de} />
        </div>
        <div>
          <label className="label">Story (EN, optional)</label>
          <textarea className="input" rows={4} name="about_en" defaultValue={b?.about_en} />
        </div>
        <div>
          <label className="label">Logo (PNG, SVG or JPG, max 400 KB)</label>
          {b?.logo && <div className="mb-2"><BrandMark name={b.name} logo={b.logo} size={48} /></div>}
          <input type="file" name="logo_file" accept="image/png,image/svg+xml,image/jpeg,image/webp" className="text-sm" />
          {b?.logo && <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" name="remove_logo" /> Remove logo</label>}
        </div>
        <div>
          <label className="label">Titelbild (Querformat, max. 4 MB)</label>
          {cover && b && <img src={`/brands/${b.slug}/media/${cover.id}`} alt="" className="mb-2 h-24 w-full rounded-lg object-cover" />}
          <input type="file" name="cover_file" accept="image/png,image/jpeg,image/webp" className="text-sm" />
          {cover && <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" name="remove_cover" /> Titelbild entfernen</label>}
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="show_on_home" defaultChecked={b ? b.show_on_home : true} className="h-4 w-4 accent-burgundy" />
          Show logo on the start page (only while it has an active challenge)
        </label>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="show_stats" defaultChecked={b?.show_stats ?? false} className="mt-0.5 h-4 w-4 accent-burgundy" />
          <span>Zahlen im Profil zeigen (machen mit · Stempel · Spots). Erst einschalten, wenn die Zahlen gut aussehen.</span>
        </label>
        <button className="btn">Save</button>
      </form>

      {b && (
        <>
          <H id="gallery">Galerie ({photos.length}/12)</H>
          {photos.length > 0 && (
            <div className="mb-4 grid grid-cols-3 gap-2">
              {photos.map((m, i) => (
                <div key={m.id} className="overflow-hidden rounded-lg border border-neutral-200 bg-white">
                  <img src={`/brands/${b.slug}/media/${m.id}`} alt="" className="aspect-square w-full object-cover" />
                  <div className="flex items-center justify-between px-1.5 py-1 text-sm">
                    <span className="flex gap-1">
                      <MoveButton brand={b.id} id={m.id} table="media" dir="up" disabled={i === 0} />
                      <MoveButton brand={b.id} id={m.id} table="media" dir="down" disabled={i === photos.length - 1} />
                    </span>
                    <form action={deleteBrandMedia}>
                      <input type="hidden" name="brand_id" value={b.id} /><input type="hidden" name="id" value={m.id} />
                      <button className="px-1 text-red-700" title="Löschen">✕</button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          )}
          {photos.length < 12 && (
            <form action={addBrandPhotos} className="card space-y-3">
              <input type="hidden" name="brand_id" value={b.id} />
              <input type="file" name="photos" multiple required accept="image/png,image/jpeg,image/webp" className="text-sm" />
              <p className="text-xs text-neutral-500">Mehrere Fotos auf einmal möglich, zusammen max. 4 MB. Größere Fotos am besten einzeln hochladen; sie werden automatisch verkleinert.</p>
              <button className="btn btn-sm">Fotos hochladen</button>
            </form>
          )}

          <H id="products">Produkte ({products.length}/12)</H>
          {products.length > 0 && (
            <ul className="mb-3 space-y-2">
              {products.map((p, i) => (
                <li key={p.id} className={`card flex items-center gap-3 p-3 ${p.available ? "" : "opacity-60"}`}>
                  <span className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-neutral-50">
                    {(p.has_image || p.image_url) && <img src={p.has_image ? `/brands/${b.slug}/product/${p.id}` : p.image_url} alt="" className="h-full w-full object-contain" />}
                  </span>
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="truncate font-bold">{p.name}</p>
                    <p className="text-neutral-600">
                      {price(p.price)}
                      {!p.available && " · ausverkauft (im Profil ausgeblendet)"}
                      {p.source !== "manual" && <span className="text-neutral-400"> · aus dem Shop</span>}
                    </p>
                  </div>
                  <span className="flex gap-1">
                    <MoveButton brand={b.id} id={p.id} table="products" dir="up" disabled={i === 0} />
                    <MoveButton brand={b.id} id={p.id} table="products" dir="down" disabled={i === products.length - 1} />
                  </span>
                  <form action={deleteProduct}>
                    <input type="hidden" name="brand_id" value={b.id} /><input type="hidden" name="id" value={p.id} />
                    <button className="px-1 text-red-700" title="Löschen">✕</button>
                  </form>
                </li>
              ))}
            </ul>
          )}
          {products.some((p) => p.source !== "manual") && (
            <form action={refreshBrandProducts} className="mb-4">
              <input type="hidden" name="brand_id" value={b.id} />
              <p className="text-xs text-neutral-500">
                Preise und Verfügbarkeit werden jeden Morgen automatisch aus dem Shop aktualisiert.{" "}
                <button className="font-medium text-burgundy underline">Jetzt aktualisieren</button>
              </p>
            </form>
          )}

          {products.length < 12 && (
            <div className="space-y-4">
              <form action={addProductFromUrl} className="card space-y-3">
                <input type="hidden" name="brand_id" value={b.id} />
                <p className="font-bold">Produkt per Link hinzufügen</p>
                <input className="input" name="url" required placeholder="Link zur Produktseite im Shop" defaultValue={typeof sp.url === "string" ? sp.url : ""} />
                <p className="text-xs text-neutral-500">Name, Foto, Preis und Verfügbarkeit werden automatisch aus dem Shop gelesen.</p>
                <button className="btn btn-sm">Hinzufügen</button>
              </form>

              <div className="card space-y-3">
                <p className="font-bold">Aus Shopify-Shop auswählen</p>
                <form method="get" action={`/admin/brands/${b.id}#products`} className="flex gap-2">
                  <input className="input" name="shop" defaultValue={shopQuery || b.shop_domain || b.website} placeholder="shop-adresse.de" />
                  <button className="btn-outline btn-sm shrink-0">Produkte laden</button>
                </form>
                {shopQuery && !shopList && <p className="text-sm text-red-700">{ERRORS.shop}</p>}
                {shopList && (
                  <form action={importShopifyProducts} className="space-y-3">
                    <input type="hidden" name="brand_id" value={b.id} />
                    <input type="hidden" name="domain" value={shopQuery} />
                    <p className="text-xs text-neutral-500">{shopList.length} Produkte gefunden. Hake bis zu {12 - products.length} an.</p>
                    <div className="max-h-96 space-y-1 overflow-y-auto rounded-lg border border-neutral-200 p-2">
                      {shopList.map((p) => (
                        <label key={p.url} className={`flex items-center gap-3 rounded p-1.5 text-sm hover:bg-neutral-50 ${have.has(p.url) ? "opacity-50" : ""}`}>
                          <input type="checkbox" name="pick" value={p.url} disabled={have.has(p.url)} className="h-4 w-4 accent-burgundy" />
                          {p.imageUrl ? <img src={p.imageUrl} alt="" loading="lazy" className="h-10 w-10 rounded object-contain" /> : <span className="h-10 w-10" />}
                          <span className="min-w-0 flex-1 truncate">{p.name}</span>
                          <span className="shrink-0 text-neutral-500">{p.price != null && `${p.price.toFixed(2).replace(".", ",")} €`}{!p.available && " · ausverkauft"}</span>
                        </label>
                      ))}
                    </div>
                    <button className="btn btn-sm">Ausgewählte hinzufügen</button>
                  </form>
                )}
              </div>

              <details className="card">
                <summary className="cursor-pointer font-bold">Von Hand eintragen</summary>
                <form action={addProductManual} className="mt-3 space-y-3">
                  <input type="hidden" name="brand_id" value={b.id} />
                  <div><label className="label">Name</label><input className="input" name="name" required /></div>
                  <div><label className="label">Preis in € (optional)</label><input className="input" name="price" inputMode="decimal" placeholder="19,90" /></div>
                  <div><label className="label">Link zum Produkt</label><input className="input" name="url" placeholder="https://" /></div>
                  <div><label className="label">Foto</label><input type="file" name="image" accept="image/png,image/jpeg,image/webp" className="text-sm" /></div>
                  <button className="btn btn-sm">Hinzufügen</button>
                </form>
              </details>
            </div>
          )}

          <div className="mt-10 border-t border-neutral-200 pt-6"><DeleteEntity kind="brand" id={b.id} name={b.name} /></div>
        </>
      )}
    </div>
  );
}

function H({ id, children }: { id: string; children: ReactNode }) {
  return <h2 id={id} className="mt-10 mb-3 scroll-mt-20 border-t border-neutral-200 pt-6 text-xl font-extrabold">{children}</h2>;
}

function MoveButton({ brand, id, table, dir, disabled }: { brand: string; id: string; table: "media" | "products"; dir: "up" | "down"; disabled: boolean }) {
  return (
    <form action={moveBrandItem}>
      <input type="hidden" name="brand_id" value={brand} /><input type="hidden" name="id" value={id} />
      <input type="hidden" name="table" value={table} /><input type="hidden" name="dir" value={dir} />
      <button disabled={disabled} className="px-1 text-neutral-500 disabled:opacity-25" title={dir === "up" ? "Nach vorne" : "Nach hinten"}>{dir === "up" ? "←" : "→"}</button>
    </form>
  );
}
