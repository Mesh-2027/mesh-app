import Link from "next/link";
import { notFound } from "next/navigation";
import { getStudio } from "@/lib/data";
import { DISCIPLINES, getT } from "@/lib/i18n";
import { saveStudio } from "@/app/actions/admin";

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
      <h1 className="mt-2 mb-5 text-2xl font-extrabold">{s ? `Edit ${s.name}` : "Add studio / run club"}</h1>
      {sp.error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">Please enter a name.</p>}
      <form action={saveStudio} className="space-y-4">
        <input type="hidden" name="id" value={s?.id || ""} />
        <div><label className="label">Name</label><input className="input" name="name" defaultValue={s?.name} required /></div>
        <div><label className="label">Address (street, postcode, city)</label><input className="input" name="address" defaultValue={s?.address} placeholder="Leopoldstraße 10, 80802 München" /></div>
        <div><label className="label">District</label><input className="input" name="district" defaultValue={s?.district} placeholder="Schwabing" /></div>
        <div><label className="label">Website / Instagram</label><input className="input" name="website" defaultValue={s?.website} /></div>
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
    </div>
  );
}
