import Link from "next/link";
import { notFound } from "next/navigation";
import { getBrand } from "@/lib/data";
import { saveBrand } from "@/app/actions/admin";
import { BrandMark } from "@/components/BrandMark";
import { ToggleActive } from "@/components/ToggleActive";
import { DeleteEntity } from "@/components/DeleteEntity";

export const dynamic = "force-dynamic";

export default async function BrandEdit({ params, searchParams }: PageProps<"/admin/brands/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const b = id === "new" ? null : await getBrand(id);
  if (id !== "new" && !b) notFound();
  return (
    <div className="max-w-xl">
      <Link href="/admin/brands" className="text-sm underline">← Brands</Link>
      <div className="mt-2 mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">{b ? `Edit ${b.name}` : "Add brand"}{b && !b.active && <span className="ml-2 rounded bg-neutral-200 px-2 py-0.5 align-middle text-xs font-normal">inactive</span>}</h1>
        {b && <ToggleActive kind="brand" id={b.id} active={b.active} back={`/admin/brands/${b.id}`} />}
      </div>
      {b && <p className="-mt-3 mb-5 text-xs text-neutral-500">Deaktivieren hides the brand and switches off all its challenges. Aktivieren switches them back on.</p>}
      {sp.error === "inuse" && <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">Löschen geht nicht: {String(sp.n)} Teilnehmer haben Challenges dieser Brand gestartet. Sonst wären deren Stempel weg. Bitte stattdessen Deaktivieren.</p>}
      {sp.error === "name" && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">Please enter a name.</p>}
      {sp.error === "logo" && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">The logo is too large (max 400 KB). PNG or SVG with a transparent background works best.</p>}
      <form action={saveBrand} className="space-y-4">
        <input type="hidden" name="id" value={b?.id || ""} />
        <div><label className="label">Name</label><input className="input" name="name" defaultValue={b?.name} required /></div>
        <div><label className="label">Website</label><input className="input" name="website" defaultValue={b?.website} placeholder="https://" /></div>
        <div>
          <label className="label">About the brand (DE), shown on its challenge page</label>
          <textarea className="input" rows={4} name="about_de" defaultValue={b?.about_de} />
        </div>
        <div>
          <label className="label">About the brand (EN, optional)</label>
          <textarea className="input" rows={4} name="about_en" defaultValue={b?.about_en} />
        </div>
        <div>
          <label className="label">Logo (PNG, SVG or JPG, max 400 KB)</label>
          {b?.logo && <div className="mb-2"><BrandMark name={b.name} logo={b.logo} size={48} /></div>}
          <input type="file" name="logo_file" accept="image/png,image/svg+xml,image/jpeg,image/webp" className="text-sm" />
          {b?.logo && (
            <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" name="remove_logo" /> Remove logo</label>
          )}
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="show_on_home" defaultChecked={b ? b.show_on_home : true} className="h-4 w-4 accent-burgundy" />
          Show logo on the start page (only while it has an active challenge)
        </label>
        <button className="btn">Save</button>
      </form>
      {b && <DeleteEntity kind="brand" id={b.id} name={b.name} />}
    </div>
  );
}
