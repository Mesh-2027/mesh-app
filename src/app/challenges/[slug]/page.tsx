import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getChallengeBySlug } from "@/lib/data";
import { fill, getT, loc } from "@/lib/i18n";
import { userOverview } from "@/lib/progress";
import { BrandMark } from "@/components/BrandMark";
import { StampCard } from "@/components/StampCard";
import { hideFinishedAction, joinAction, leaveAction } from "@/app/actions/user";
import { extUrl } from "@/lib/extUrl";

// Challenge page (only after sign-up): rules, reward, the brand's own intro, and the user's stamp card.
export default async function ChallengePage({ params }: PageProps<"/challenges/[slug]">) {
  const { slug } = await params;
  const user = await requireUser(`/challenges/${slug}`);
  const { t, lang } = await getT();
  const c = await getChallengeBySlug(slug);
  if (!c) notFound();
  const { joined } = await userOverview(user.id);
  const mine = joined.find((j) => j.challenge.id === c.id);
  const about = lang === "en" && c.brand_about_en?.trim() ? c.brand_about_en : c.brand_about_de;
  const reward = loc(c, "voucher_text", lang);

  return (
    <div className="space-y-6">
      <Link href="/me/challenges" className="text-sm underline">← {t.me.allChallenges}</Link>
      <div className="rounded-3xl bg-sky p-6">
        <Link href={`/brands/${c.brand_slug}`} className="inline-block"><BrandMark name={c.brand_name || ""} logo={c.brand_logo} size={48} /></Link>
        <Link href={`/brands/${c.brand_slug}`} className="mt-4 block text-xs font-bold uppercase tracking-widest text-burgundy hover:underline">{c.brand_name}</Link>
        <h1 className="mt-1 text-3xl font-extrabold">{loc(c, "title", lang)}</h1>
        <p className="mt-3">{loc(c, "description", lang)}</p>
        {!mine && c.active && (
          <form action={joinAction} className="mt-5">
            <input type="hidden" name="challenge_id" value={c.id} />
            <input type="hidden" name="back" value={`/challenges/${c.slug}`} />
            <button className="btn btn-join w-full sm:w-auto">{t.me.join} →</button>
          </form>
        )}
      </div>

      {mine && (
        <section className="card">
          <h2 className="mb-4 font-bold">{t.me.yourCard}</h2>
          <StampCard progress={mine.progress} stamps={mine.stamps} labels={{ stamps: t.me.stamps, spots: t.me.spots, disc: t.disc }} />
          {mine.enrollment.completed_at && (
            <Link href={`/voucher/${c.slug}`} className="btn mt-4 w-full">{t.me.showVoucher}</Link>
          )}
        </section>
      )}

      <section className="card">
        <h2 className="mb-3 font-bold">{t.me.rulesTitle}</h2>
        <ul className="space-y-2 text-sm">
          <li>✓ {fill(t.me.ruleStamps, { n: String(c.stamps_required) })}</li>
          <li>✓ {fill(t.me.ruleSpots, { n: String(c.min_spots) })}</li>
          {Object.entries(c.discipline_minimums || {}).map(([d, n]) => (
            <li key={d}>✓ {fill(t.me.ruleDisc, { n: String(n), d: t.disc[d] || d })}</li>
          ))}
          <li className="text-neutral-600">{t.home.steps[1].d}</li>
        </ul>
      </section>

      {reward && (
        <section className="card border-burgundy">
          <h2 className="mb-1 font-bold">{t.me.reward}</h2>
          <p className="slab text-xl font-extrabold text-burgundy">{reward}</p>
          {!mine?.enrollment.completed_at && <p className="mt-1 text-xs text-neutral-500">{t.me.rewardNote}</p>}
        </section>
      )}

      {about?.trim() && (
        <section className="card">
          <h2 className="mb-3 font-bold">{t.me.about} {c.brand_name}</h2>
          <p className="whitespace-pre-line text-sm leading-relaxed">{about}</p>
          <div className="mt-3 flex flex-wrap gap-4 text-sm font-medium">
            <Link href={`/brands/${c.brand_slug}`} className="text-burgundy underline">{t.brand.profile} →</Link>
            {c.brand_website && <a href={extUrl(c.brand_website)} target="_blank" rel="noopener" className="underline">{t.me.website}</a>}
          </div>
        </section>
      )}
      {mine && !mine.enrollment.completed_at && (
        <details className="rounded-2xl border border-neutral-200 bg-white p-4 text-sm">
          <summary className="cursor-pointer font-semibold text-neutral-600">{t.me.leaveTitle}</summary>
          <form action={leaveAction} className="mt-3">
            <input type="hidden" name="challenge_id" value={c.id} />
            <input type="hidden" name="back" value={`/challenges/${c.slug}`} />
            <p className="text-neutral-700">{fill(t.me.leaveText, { n: String(mine.progress.stamps) })}</p>
            <label className="mt-3 flex items-start gap-2">
              <input type="checkbox" name="confirm" required className="mt-0.5 h-4 w-4 accent-red-700" />
              <span>{t.me.leaveConfirm}</span>
            </label>
            <button className="btn-outline btn-sm mt-3 border-red-300 text-red-700 hover:border-red-700 hover:bg-red-700">{t.me.leaveButton}</button>
          </form>
        </details>
      )}
      {mine?.enrollment.completed_at && !mine.enrollment.hidden_at && (
        <details className="rounded-2xl border border-neutral-200 bg-white p-4 text-sm">
          <summary className="cursor-pointer font-semibold text-neutral-600">{t.me.hideTitle}</summary>
          <form action={hideFinishedAction} className="mt-3">
            <input type="hidden" name="challenge_id" value={c.id} />
            <p className="text-neutral-700">{t.me.hideText}</p>
            <button className="btn-outline btn-sm mt-3">{t.me.hideButton}</button>
          </form>
        </details>
      )}
    </div>
  );
}
