import Link from "next/link";
import { notFound } from "next/navigation";
import { getChallenge, listBrands } from "@/lib/data";
import { DISCIPLINES, getT } from "@/lib/i18n";
import { saveChallenge } from "@/app/actions/admin";

export const dynamic = "force-dynamic";

export default async function ChallengeEdit({ params, searchParams }: PageProps<"/admin/challenges/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const c = id === "new" ? null : await getChallenge(id);
  if (id !== "new" && !c) notFound();
  const brands = await listBrands();
  const { t } = await getT();
  return (
    <div className="max-w-2xl">
      <Link href="/admin/challenges" className="text-sm underline">← Challenges</Link>
      <h1 className="mt-2 mb-5 text-2xl font-extrabold">{c ? `Edit ${c.title_de}` : "Add challenge"}</h1>
      {brands.length === 0 && <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm">Add a brand first.</p>}
      {sp.error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">Brand and German title are required.</p>}
      <form action={saveChallenge} className="space-y-5">
        <input type="hidden" name="id" value={c?.id || ""} />
        <div>
          <label className="label">Brand</label>
          <select className="input" name="brand_id" defaultValue={c?.brand_id || ""} required>
            <option value="" disabled>Choose…</option>
            {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label">Title (DE)</label><input className="input" name="title_de" defaultValue={c?.title_de} required /></div>
          <div><label className="label">Title (EN, optional)</label><input className="input" name="title_en" defaultValue={c?.title_en} /></div>
          <div><label className="label">Description (DE)</label><textarea className="input" rows={3} name="description_de" defaultValue={c?.description_de} /></div>
          <div><label className="label">Description (EN)</label><textarea className="input" rows={3} name="description_en" defaultValue={c?.description_en} /></div>
        </div>

        <fieldset className="card space-y-4">
          <legend className="px-1 font-bold">Rules</legend>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Stamps needed</label><input className="input" type="number" min={1} name="stamps_required" defaultValue={c?.stamps_required ?? 6} /></div>
            <div><label className="label">Min. different spots</label><input className="input" type="number" min={1} name="min_spots" defaultValue={c?.min_spots ?? 3} /></div>
          </div>
          <div>
            <p className="label">Discipline minimums (leave 0 for none)</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {DISCIPLINES.map((d) => (
                <label key={d} className="flex items-center justify-between gap-2 rounded-lg border border-neutral-200 px-2 py-1 text-sm">
                  {t.disc[d]}
                  <input type="number" min={0} max={20} name={`min_${d}`} defaultValue={c?.discipline_minimums?.[d] ?? 0} className="w-14 rounded border border-neutral-300 px-1 py-0.5" />
                </label>
              ))}
            </div>
          </div>
        </fieldset>

        <fieldset className="card space-y-4">
          <legend className="px-1 font-bold">Voucher</legend>
          <div><label className="label">Shared discount code</label><input className="input" name="voucher_code" defaultValue={c?.voucher_code} placeholder="CIRCUIT20" /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Voucher text (DE)</label><input className="input" name="voucher_text_de" defaultValue={c?.voucher_text_de} placeholder="20 % Rabatt auf deine Bestellung" /></div>
            <div><label className="label">Voucher text (EN)</label><input className="input" name="voucher_text_en" defaultValue={c?.voucher_text_en} placeholder="20% off your order" /></div>
          </div>
          <div>
            <label className="label">Voucher value in € (for sorting “Höchster Wert”)</label>
            <input className="input" name="voucher_value" type="number" min="0" step="0.01" defaultValue={c?.voucher_value ?? ""} placeholder="e.g. 15" />
            <p className="mt-1 text-xs text-neutral-500">Optional. For % vouchers enter the typical € saving. Empty = first number in the voucher text.</p>
          </div>
          <div><label className="label">Shop link</label><input className="input" name="shop_url" defaultValue={c?.shop_url} placeholder="https://" /></div>
          <div>
            <label className="label">Add unique codes (optional, one per line)</label>
            <textarea className="input font-mono text-sm" rows={4} name="unique_codes" placeholder={"ABC123\nABC124\n…"} />
            <p className="mt-1 text-xs text-neutral-500">Each finisher gets one unique code. When they run out, finishers get the shared code.</p>
          </div>
        </fieldset>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="active" defaultChecked={c ? c.active : true} className="h-4 w-4 accent-burgundy" /> Active (users can join and collect stamps)
        </label>
        <button className="btn">Save</button>
      </form>
    </div>
  );
}
