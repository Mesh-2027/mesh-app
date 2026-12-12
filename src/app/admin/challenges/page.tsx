import Link from "next/link";
import { listChallenges } from "@/lib/data";
import { q } from "@/lib/db";
import { getT } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function ChallengesAdmin({ searchParams }: PageProps<"/admin/challenges">) {
  const sp = await searchParams;
  const { t } = await getT();
  const challenges = await listChallenges(false);
  const codes = await q<{ challenge_id: string; total: number; free: number }>(
    "select challenge_id, count(*)::int as total, count(*) filter (where assigned_to is null)::int as free from voucher_codes group by challenge_id",
  );
  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-extrabold">Challenges</h1>
        <Link href="/admin/challenges/new" className="btn btn-sm">+ Add challenge</Link>
      </div>
      {sp.saved && <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">Saved.</p>}
      <div className="space-y-3">
        {challenges.map((c) => {
          const cc = codes.find((x) => x.challenge_id === c.id);
          const mins = Object.entries(c.discipline_minimums || {}).map(([d, n]) => `≥${n} ${t.disc[d] || d}`);
          return (
            <div key={c.id} className="card flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-bold">
                  {c.title_de} {!c.active && <span className="ml-2 rounded bg-neutral-200 px-2 py-0.5 text-xs">inactive</span>}
                </p>
                <p className="text-sm text-neutral-600">{c.brand_name}</p>
                <p className="mt-1 text-xs">
                  {c.stamps_required} stamps · ≥{c.min_spots} spots{mins.length ? ` · ${mins.join(" · ")}` : ""}
                </p>
                <p className="mt-1 text-xs text-neutral-600">
                  Shared code: <code>{c.voucher_code || "–"}</code>
                  {cc ? ` · unique codes: ${cc.free} of ${cc.total} left` : ""}
                </p>
              </div>
              <Link href={`/admin/challenges/${c.id}`} className="btn-outline btn-sm">Edit</Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
