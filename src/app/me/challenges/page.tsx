import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getT, loc } from "@/lib/i18n";
import { userOverview } from "@/lib/progress";
import { UserTabs } from "@/components/UserTabs";
import { BrandMark } from "@/components/BrandMark";
import { RewardBox } from "@/components/RewardBox";
import { joinAction } from "@/app/actions/user";
import { SortSelect } from "@/components/SortSelect";
import { SORTS, sortChallenges, type ChallengeSort } from "@/lib/sortChallenges";

export default async function ChallengesTab({ searchParams }: { searchParams: Promise<{ sort?: string }> }) {
  const sp = await searchParams;
  const sort: ChallengeSort = (SORTS as readonly string[]).includes(sp.sort || "") ? (sp.sort as ChallengeSort) : "new";
  const user = await requireUser("/me/challenges");
  const { t, lang } = await getT();
  const { joined, challenges } = await userOverview(user.id);
  const status = (id: string) => joined.find((j) => j.challenge.id === id);
  const list = sortChallenges(challenges.filter((c) => c.active || status(c.id)), sort, (c) => loc(c, "title", lang));
  const finished = joined.filter((j) => j.enrollment.completed_at).length;

  return (
    <div>
      <h1 className="mb-1 text-3xl font-extrabold">{t.me.allChallenges}</h1>
      <p className="mb-5 text-sm text-neutral-600">{t.me.allChallengesLead}</p>
      <UserTabs active="challenges" labels={t.me.tabs} counts={{ finished }} />
      <div className="mb-4 flex justify-end">
        <SortSelect
          value={sort}
          label={t.me.sortLabel}
          options={[
            { value: "az", label: t.me.sortAz },
            { value: "new", label: t.me.sortNew },
            { value: "value", label: t.me.sortValue },
          ]}
        />
      </div>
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
              <RewardBox label={t.me.reward} text={loc(c, "voucher_text", lang)} className="mt-4" />
              <p className="mt-3 text-sm text-neutral-700">{loc(c, "description", lang)}</p>
              <div className="mt-4 flex items-center justify-between gap-3">
                {s ? (
                  <span className="rounded-full bg-sky px-3 py-1 text-xs font-semibold">
                    {s.enrollment.completed_at ? `✓ ${t.me.complete}` : `${t.me.joined} · ${s.progress.stamps}/${s.progress.required}`}
                  </span>
                ) : null}
                {s && <Link href={`/challenges/${c.slug}`} className="text-sm font-medium underline">{t.me.details}</Link>}
              </div>
              {!s && (
                <>
                  <form action={joinAction}>
                    <input type="hidden" name="challenge_id" value={c.id} />
                    <button className="btn btn-join w-full">{t.me.join} →</button>
                  </form>
                  <Link href={`/challenges/${c.slug}`} className="mt-2 block text-center text-sm font-medium underline">{t.me.details}</Link>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
