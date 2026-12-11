import { q } from "@/lib/db";
import { setReviewHidden } from "@/app/actions/admin";

export const dynamic = "force-dynamic";

export default async function ReviewsAdmin() {
  const rows = await q<{ id: string; rating: number; body: string; hidden: boolean; created_at: Date; studio: string; email: string; author: string }>(
    `select r.id, r.rating, r.body, r.hidden, r.created_at, s.name as studio, p.email, p.first_name || ' ' || p.last_name as author
     from reviews r join studios s on s.id = r.studio_id join profiles p on p.id = r.profile_id order by r.created_at desc limit 500`,
  );
  return (
    <div>
      <h1 className="mb-2 text-2xl font-extrabold">Reviews</h1>
      <p className="mb-4 text-sm text-neutral-600">Only people who checked in at a studio can review it. Hide anything offensive or unfair; hidden reviews don&apos;t count toward the rating.</p>
      {rows.length === 0 && <p className="text-sm text-neutral-500">No reviews yet.</p>}
      <div className="space-y-3">
        {rows.map((r) => (
          <div key={r.id} className={`card ${r.hidden ? "opacity-50" : ""}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-bold">{r.studio} · {"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</p>
                <p className="text-xs text-neutral-500">{r.author} ({r.email}) · {new Date(r.created_at).toLocaleDateString("de-DE")}</p>
                {r.body && <p className="mt-2 text-sm">{r.body}</p>}
              </div>
              <form action={setReviewHidden}>
                <input type="hidden" name="id" value={r.id} />
                <input type="hidden" name="hidden" value={r.hidden ? "false" : "true"} />
                <button className="btn-outline btn-sm">{r.hidden ? "Show again" : "Hide"}</button>
              </form>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
