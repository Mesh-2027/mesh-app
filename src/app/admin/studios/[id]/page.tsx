import Link from "next/link";
import { notFound } from "next/navigation";
import { getStudio } from "@/lib/data";
import { DISCIPLINES, getT } from "@/lib/i18n";
import { saveStudio } from "@/app/actions/admin";
import { MapsImport } from "@/components/MapsImport";
import { ToggleActive } from "@/components/ToggleActive";
import { DeleteEntity } from "@/components/DeleteEntity";

export const dynamic = "force-dynamic";

export default async function StudioEdit({ params, searchParams }: PageProps<"/admin/studios/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const s = id === "new" ? null : await getStudio(id);
  if (id !== "new" && !s) notFound();
  const { t } = await getT();
  return (
    <div className="max-w-xl">
      <Link href="/admin/studios" className="text-sm underline">← Studios</Link>
      <div className="mt-2 mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">{s ? `Edit ${s.name}` : "Add studio / run club"}{s && !s.active && <span className="ml-2 rounded bg-neutral-200 px-2 py-0.5 align-middle text-xs font-normal">inactive</span>}</h1>
        {s && <ToggleActive kind="studio" id={s.id} active={s.active} back={`/admin/studios/${s.id}`} />}
      </div>
      {sp.error === "inuse" && <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">Löschen geht nicht: {String(sp.n)} Stempel wurden hier schon geholt. Sonst wären deren Stempel weg. Bitte stattdessen Deaktivieren.</p>}
      {sp.error === "name" && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">Please enter a name.</p>}
      {sp.error === "logo" && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">The logo is too large (max 400 KB). A square PNG or SVG works best.</p>}
      {sp.error === "photo" && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">The photo is too large (max 700 KB). Make it smaller, e.g. with squoosh.app, and try again.</p>}
      <form action={saveStudio} className="space-y-4">
        <input type="hidden" name="id" value={s?.id || ""} />
        <MapsImport />
        <div><label className="label">Name</label><input className="input" name="name" defaultValue={s?.name} required /></div>
        <div><label className="label">Address (street, postcode, city)</label><input className="input" name="address" defaultValue={s?.address} placeholder="Leopoldstraße 10, 80802 München" /></div>
        <div><label className="label">District</label><input className="input" name="district" defaultValue={s?.district} placeholder="Schwabing" /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="label">Website</label><input className="input" name="website" defaultValue={s?.website} placeholder="https://" /></div>
          <div><label className="label">Instagram handle</label><input className="input" name="instagram" defaultValue={s?.instagram} placeholder="tutti.munich" /></div>
        </div>
        <div>
          <label className="label">Opening hours (one line per rule)</label>
          <textarea className="input" rows={3} name="opening_hours" defaultValue={s?.opening_hours} placeholder={"Mo–Fr 07:00–21:00\nSa–So 09:00–18:00"} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div><label className="label">Offer for Circuit members (DE)</label><input className="input" name="offer_de" defaultValue={s?.offer_de} placeholder="Erste Stunde 15 € · Wellpass & USC" /></div>
          <div><label className="label">Offer (EN, optional)</label><input className="input" name="offer_en" defaultValue={s?.offer_en} placeholder="First class €15 · Wellpass & USC" /></div>
          <div><label className="label">About the studio (DE)</label><textarea className="input" rows={4} name="description_de" defaultValue={s?.description_de} /></div>
          <div><label className="label">About (EN, optional)</label><textarea className="input" rows={4} name="description_en" defaultValue={s?.description_en} /></div>
        </div>
        <div>
          <label className="label">Logo (square PNG/SVG, max 400 KB)</label>
          {s?.logo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={s.logo} alt="" className="mb-2 h-16 w-16 rounded-xl border border-neutral-200 bg-white object-contain p-1" />
          )}
          <input type="file" name="logo_file" accept="image/png,image/svg+xml,image/jpeg,image/webp" className="text-sm" />
          {s?.logo && <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" name="remove_logo" /> Remove logo</label>}
        </div>
        <div>
          <label className="label">Photo for the profile (JPG/PNG, max 700 KB, landscape works best)</label>
          {s?.photo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={s.photo} alt="" className="mb-2 h-28 w-48 rounded-lg object-cover" />
          )}
          <input type="file" name="photo_file" accept="image/jpeg,image/png,image/webp" className="text-sm" />
          {s?.photo && <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" name="remove_photo" /> Remove photo</label>}
        </div>
        <div>
          <p className="label">Map pin</p>
          <p className="mb-2 text-xs text-neutral-500">Filled in automatically from the address when you save. If the pin is wrong: in Google Maps, right-click the spot, click the numbers at the top to copy them, and paste them here (first number = latitude).</p>
          <div className="grid grid-cols-2 gap-3">
            <input className="input" name="lat" defaultValue={s?.lat ?? ""} placeholder="Latitude, e.g. 48.1546" />
            <input className="input" name="lng" defaultValue={s?.lng ?? ""} placeholder="Longitude, e.g. 11.5838" />
          </div>
          {s && s.lat == null && <p className="mt-1 text-xs text-amber-700">No map pin yet: this studio is not shown on the map.</p>}
        </div>
        <fieldset>
          <legend className="label">Disciplines</legend>
          <div className="flex flex-wrap gap-2">
            {DISCIPLINES.map((d) => (
              <label key={d} className="flex items-center gap-2 rounded-lg border border-neutral-300 px-3 py-1.5 text-sm has-[:checked]:border-burgundy has-[:checked]:bg-burgundy has-[:checked]:text-white">
                <input type="checkbox" name="disciplines" value={d} defaultChecked={s?.disciplines.includes(d)} className="sr-only" />
                {t.disc[d]}
              </label>
            ))}
          </div>
        </fieldset>
        {s && (
          <div>
            <label className="label">Link name (slug, used in the QR code)</label>
            <input className="input" name="slug" defaultValue={s.slug} />
            <p className="mt-1 text-xs text-amber-700">Changing this breaks QR posters that are already printed.</p>
          </div>
        )}
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="active" defaultChecked={s ? s.active : true} className="h-4 w-4 accent-burgundy" /> Active (shown on the start page, check-ins allowed)
        </label>
        <button className="btn">Save</button>
      </form>
      {s && <DeleteEntity kind="studio" id={s.id} name={s.name} />}
    </div>
  );
}
