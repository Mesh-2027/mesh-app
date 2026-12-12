import Link from "next/link";
import { listBrands } from "@/lib/data";
import { baseUrl } from "@/lib/url";
import { BrandMark } from "@/components/BrandMark";
import { ToggleActive } from "@/components/ToggleActive";
import { AdminSearch, matches } from "@/components/AdminSearch";

export const dynamic = "force-dynamic";

export default async function BrandsAdmin({ searchParams }: PageProps<"/admin/brands">) {
  const sp = await searchParams;
  const query = typeof sp.q === "string" ? sp.q : "";
  const all = await listBrands();
  const brands = all.filter((b) => matches(query, b.name, b.website, b.slug));
  const base = await baseUrl();
  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-extrabold">Brands</h1>
        <Link href="/admin/brands/new" className="btn btn-sm">+ Add brand</Link>
      </div>
      {sp.saved && <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">Saved.</p>}
      {sp.deleted && <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">Brand gelöscht.</p>}
      <AdminSearch value={query} base="/admin/brands" placeholder="Brand suchen" suggestions={all.map((b) => b.name)} />
      {query && <p className="mb-3 text-sm text-neutral-600">{brands.length} von {all.length} Brands</p>}
      <div className="space-y-3">
        {brands.map((b) => {
          const ref = `${base}/?ref=brand-${b.slug}`;
          return (
            <div key={b.id} className={`card ${b.active ? "" : "opacity-60"}`}>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <BrandMark name={b.name} logo={b.logo} size={40} />
                  <span className="font-bold">{b.name}</span>
                  {!b.active && <span className="rounded bg-neutral-200 px-2 py-0.5 text-xs">inactive</span>}
                  {b.active && !b.show_on_home && <span className="rounded bg-neutral-200 px-2 py-0.5 text-xs">hidden on start page</span>}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link href={`/admin/brands/${b.id}`} className="btn-outline btn-sm">Edit</Link>
                  <ToggleActive kind="brand" id={b.id} active={b.active} back="/admin/brands" />
                </div>
              </div>
              <p className="mt-3 text-xs text-neutral-600">
                Referral link: <code className="break-all">{ref}</code> ·{" "}
                <a className="underline" href={`/admin/qr?text=${encodeURIComponent(ref)}&name=ref-brand-${b.slug}`}>QR (PNG)</a>
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
