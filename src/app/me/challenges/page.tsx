import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getT, loc } from "@/lib/i18n";
import { userOverview } from "@/lib/progress";
import { UserTabs } from "@/components/UserTabs";
import { BrandMark } from "@/components/BrandMark";
import { GiftIcon } from "@/components/GiftIcon";
import { joinAction } from "@/app/actions/user";

export default async function ChallengesTab() {
  const user = await requireUser("/me/challenges");
  const { t, lang } = await getT();
  const { joined, challenges } = await userOverview(user.id);
  const status = (id: string) => joined.find((j) => j.challenge.id === id);
  const list = challenges.filter((c) => c.active || status(c.id));
  const finished = joined.filter((j) => j.enrollment.completed_at).length;

  return (
    <div>
      <h1 className="mb-1 text-3xl font-extrabold">{t.me.allChallenges}</h1>
      <p className="mb-5 text-sm text-neutral-600">{t.me.allChallengesLead}</p>
      <UserTabs active="challenges" labels={t.me.tabs} counts={{ finished }} />
      <div className="space-y-3">
        {list.map((c) => {
          const s = status(c.id);
          return (
            <div key={c.id} className="card">
              <Link href={`/challenges/${c.slug}`} className="flex items-center gap-3">
                <BrandMark name={c.brand_name || ""} logo={c.brand_logo} size={40} />
                <div className="min-w-0 flex-1">
                  <p className="text-xs uppercase tracking-widest text-neutral-500">{c.brand_name}</p>
                  <h2 className="font-bold">{loc(c, "title", lang)}</h2>
                </div>
                <span className="text-neutral-400">›</span>
              </Link>
              {loc(c, "voucher_text", lang) && (
                <div className="mt-4 flex items-center gap-3 rounded-2xl bg-burgundy px-4 py-3 text-white">
                  <GiftIcon size={22} className="shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-widest text-white/75">{t.me.reward}</p>
                    <p className="slab text-lg font-extrabold leading-snug">{loc(c, "voucher_text", lang)}</p>
                  </div>
                </div>
              )}
              <p className="mt-3 text-sm text-neutral-700">{loc(c, "description", lang)}</p>
              <div className="mt-4 flex items-center justify-between gap-3">
                {s ? (
                  <span className="rounded-full bg-sky px-3 py-1 text-xs font-semibold">
                    {s.enrollment.completed_at ? `✓ ${t.me.complete}` : `${t.me.joined} · ${s.progress.stamps}/${s.progress.required}`}
                  </span>
                ) : (
                  <form action={joinAction}>
                    <input type="hidden" name="challenge_id" value={c.id} />
                    <button className="btn btn-sm">{t.me.join}</button>
                  </form>
                )}
                <Link href={`/challenges/${c.slug}`} className="text-sm font-medium underline">{t.me.details}</Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
