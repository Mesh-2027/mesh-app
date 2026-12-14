/* eslint-disable @next/next/no-img-element */
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBrand, listBrandMedia } from "@/lib/data";
import { saveBrand } from "@/app/actions/admin";
import { deleteBrandMedia, moveBrandItem } from "@/app/actions/brandProfile";
import { BrandMark } from "@/components/BrandMark";
import { BRAND_TAGS, BRAND_TAG_LABELS_DE } from "@/lib/i18n";
import { ToggleActive } from "@/components/ToggleActive";
import { DeleteEntity } from "@/components/DeleteEntity";
import { GalleryUploader } from "@/components/GalleryUploader";
import { ShrinkFileInput } from "@/components/ShrinkFileInput";

export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  name: "Please enter a name.",
  logo: "The logo is too large (max 400 KB). PNG or SVG with a transparent background works best.",
  cover: "Das Titelbild konnte nicht gespeichert werden (max. 4 MB, JPG/PNG/WebP).",
  photo: "Ein Foto konnte nicht gespeichert werden (max. 4 MB pro Upload, JPG/PNG/WebP).",
};

function message(msg: string) {
  const m = msg.match(/^photos-(\d+)$/);
  if (m) return `${m[1]} Foto(s) hinzugefügt.`;
  return "";
}

export default async function BrandEdit({ params, searchParams }: PageProps<"/admin/brands/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const b = id === "new" ? null : await getBrand(id);
  if (id !== "new" && !b) notFound();
  const media = b ? await listBrandMedia(b.id) : [];
  const cover = media.find((m) => m.kind === "cover");
  const photos = media.filter((m) => m.kind === "photo");
  const err = typeof sp.error === "string" ? ERRORS[sp.error] : "";
  const msg = typeof sp.msg === "string" ? message(sp.msg) : "";
  // Gallery messages are shown in the gallery section (the page is long; a message at the top goes unseen).
  const section = typeof sp.msg === "string" ? (/^photos-/.test(sp.msg) ? "gallery" : "") : sp.error === "photo" ? "gallery" : "";
  const inSection = section !== "";
  const banner = (
    <>
      {msg && <p className="mb-3 rounded-lg bg-green-50 p-3 text-sm text-green-800">{msg}</p>}
      {err && <p className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{err}</p>}
    </>
  );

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
      {!inSection && msg && <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">{msg}</p>}
      {!inSection && err && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{err}</p>}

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
          <label className="label">Titelbild (Querformat)</label>
          {cover && b && <img src={`/brands/${b.slug}/media/${cover.id}`} alt="" className="mb-2 h-24 w-full rounded-lg object-cover" />}
          <ShrinkFileInput name="cover_file" maxSide={2000} className="text-sm" />
          {cover && <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" name="remove_cover" /> Titelbild entfernen</label>}
        </div>
        <fieldset>
          <legend className="label">Tags (Produktgruppen, auf dem Profil unter „Info“)</legend>
          <div className="flex flex-wrap gap-2">
            {BRAND_TAGS.map((k) => (
              <label key={k} className="flex items-center gap-2 rounded-lg border border-neutral-300 px-3 py-1.5 text-sm has-[:checked]:border-burgundy has-[:checked]:bg-burgundy has-[:checked]:text-white">
                <input type="checkbox" name="tags" value={k} defaultChecked={b?.tags?.includes(k)} className="sr-only" />
                {BRAND_TAG_LABELS_DE[k]}
              </label>
            ))}
          </div>
        </fieldset>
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
          {section === "gallery" && banner}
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
          {photos.length < 12 && <GalleryUploader brandId={b.id} free={12 - photos.length} />}

          <div className="mt-10 border-t border-neutral-200 pt-6"><DeleteEntity kind="brand" id={b.id} name={b.name} /></div>
        </>
      )}
    </div>
  );
}

function H({ id, children }: { id: string; children: ReactNode }) {
  return <h2 id={id} className="mt-10 mb-3 scroll-mt-20 border-t border-neutral-200 pt-6 text-xl font-extrabold">{children}</h2>;
}

function MoveButton({ brand, id, table, dir, disabled }: { brand: string; id: string; table: "media"; dir: "up" | "down"; disabled: boolean }) {
  return (
    <form action={moveBrandItem}>
      <input type="hidden" name="brand_id" value={brand} /><input type="hidden" name="id" value={id} />
      <input type="hidden" name="table" value={table} /><input type="hidden" name="dir" value={dir} />
      <button disabled={disabled} className="px-1 text-neutral-500 disabled:opacity-25" title={dir === "up" ? "Nach vorne" : "Nach hinten"}>{dir === "up" ? "←" : "→"}</button>
    </form>
  );
}
