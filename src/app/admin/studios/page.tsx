import Link from "next/link";
import { listStudios } from "@/lib/data";
import { baseUrl } from "@/lib/url";
import { getT } from "@/lib/i18n";
import { ToggleActive } from "@/components/ToggleActive";

export const dynamic = "force-dynamic";

export default async function StudiosAdmin({ searchParams }: PageProps<"/admin/studios">) {
  const sp = await searchParams;
  const studios = await listStudios(false);
  const base = await baseUrl();
  const { t } = await getT();
  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-extrabold">Studios & run clubs</h1>
        <Link href="/admin/studios/new" className="btn btn-sm">+ Add studio</Link>
      </div>
      {sp.saved && <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">Saved.</p>}
      <div className="space-y-3">
        {studios.map((s) => {
          const ref = `${base}/?ref=studio-${s.slug}`;
          return (
            <div key={s.id} className={`card ${s.active ? "" : "opacity-60"}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-bold">{s.name} {!s.active && <span className="ml-2 rounded bg-neutral-200 px-2 py-0.5 text-xs">inactive</span>}</p>
                  <p className="text-sm text-neutral-600">{s.address}</p>
                  <p className="text-xs text-burgundy">{s.disciplines.map((d) => t.disc[d] || d).join(" · ")}</p>
                  {s.lat == null && <p className="text-xs text-amber-700">No map pin – open Edit and add coordinates.</p>}
                </div>
                <div className="flex flex-wrap gap-2">
                  <a href={`/admin/studios/${s.id}/poster`} className="btn btn-sm" target="_blank">QR poster (PDF)</a>
                  <Link href={`/admin/studios/${s.id}`} className="btn-outline btn-sm">Edit</Link>
                  <ToggleActive kind="studio" id={s.id} active={s.active} back="/admin/studios" />
                </div>
              </div>
              <div className="mt-3 grid gap-1 text-xs text-neutral-600">
                <p>Check-in URL (on poster): <code className="break-all">{base}/c/{s.slug}</code></p>
                <p>
                  Referral link: <code className="break-all">{ref}</code> ·{" "}
                  <a className="underline" href={`/admin/qr?text=${encodeURIComponent(ref)}&name=ref-studio-${s.slug}`}>QR (PNG)</a>
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
