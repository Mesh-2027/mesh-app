import { Arrow } from "@/components/Arrow";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getChallengeBySlug } from "@/lib/data";
import { fill, getT, loc } from "@/lib/i18n";
import { userOverview } from "@/lib/progress";
import { BrandMark } from "@/components/BrandMark";
import { StampCard } from "@/components/StampCard";
import { ScanStampCard } from "@/components/ScanStampCard";
import { hideFinishedAction, joinAction, leaveAction } from "@/app/actions/user";
import { instagramHandle } from "@/lib/instagram";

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
  const tagline = lang === "en" && c.brand_tagline_en?.trim() ? c.brand_tagline_en : c.brand_tagline_de;

  return (
    <div className="space-y-6">
      <Link href="/me/challenges" className="inline-flex items-center gap-1.5 rounded-full bg-burgundy/10 px-3.5 py-1.5 text-sm font-semibold text-burgundy hover:bg-burgundy/15"><Arrow dir="left" /> {t.me.allChallenges}</Link>
      <div className="rounded-3xl bg-sky p-6">
        <Link href={`/brands/${c.brand_slug}?from=${c.slug}`} className="inline-block"><BrandMark name={c.brand_name || ""} logo={c.brand_logo} size={48} /></Link>
        <Link href={`/brands/${c.brand_slug}?from=${c.slug}`} className="mt-4 block text-xs font-bold uppercase tracking-widest text-burgundy hover:underline">{c.brand_name}</Link>
        <h1 className="mt-1 text-3xl font-extrabold">{loc(c, "title", lang)}</h1>
        <p className="mt-3">{loc(c, "description", lang)}</p>
        {/* "Presented by": a small cover-photo card like the brand story box (Patrick, Dec 18). */}
        <Link href={`/brands/${c.brand_slug}?from=${c.slug}`}
          className="group relative mt-5 block h-32 overflow-hidden rounded-2xl bg-gradient-to-br from-sky to-burgundy/60 bg-cover bg-center shadow-sm transition hover:shadow-md"
          style={c.brand_cover_id ? { backgroundImage: `url(/brands/${c.brand_slug}/media/${c.brand_cover_id})` } : undefined}>
          <span className="absolute inset-0 bg-gradient-to-b from-transparent from-20% to-black/65" />
          <span className="absolute inset-x-3 bottom-3 flex items-center gap-3 text-white">
            <BrandMark name={c.brand_name || ""} logo={c.brand_logo} size={40} />
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block text-[11px] opacity-85">{t.brand.presentedBy}</span>
              <span className="block truncate font-extrabold">{c.brand_name}{instagramHandle(c.brand_instagram || "") && <span className="font-medium opacity-85"> · @{instagramHandle(c.brand_instagram || "")}</span>}</span>
              {tagline && <span className="block truncate text-xs opacity-90">{tagline}</span>}
            </span>
            <Arrow className="text-lg text-white transition group-hover:translate-x-0.5" />
          </span>
        </Link>
        {!mine && c.active && (
          <form action={joinAction} className="mt-5">
            <input type="hidden" name="challenge_id" value={c.id} />
            <input type="hidden" name="back" value={`/challenges/${c.slug}`} />
            <button className="btn btn-join w-full sm:w-auto">{t.me.join} <Arrow /></button>
          </form>
        )}
      </div>

      {mine && (
        <section className="card">
          <h2 className="mb-4 font-bold">{t.me.yourCard}</h2>
          {!mine.enrollment.completed_at && c.active ? (
            <ScanStampCard challengeSlug={c.slug} scanLabel={t.me.scan} scanner={t.scanner}>
              <StampCard progress={mine.progress} stamps={mine.stamps} labels={{ stamps: t.me.stamps, spots: t.me.spots, disc: t.disc }} />
            </ScanStampCard>
          ) : (
            <StampCard progress={mine.progress} stamps={mine.stamps} labels={{ stamps: t.me.stamps, spots: t.me.spots, disc: t.disc }} />
          )}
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

      {/* Brand story box: cover photo with name + bio, the start of the story, links to profile and Instagram. */}
      <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
        <Link href={`/brands/${c.brand_slug}?from=${c.slug}`} className="relative block h-44 bg-gradient-to-br from-sky to-burgundy/60 bg-cover bg-center"
          style={c.brand_cover_id ? { backgroundImage: `url(/brands/${c.brand_slug}/media/${c.brand_cover_id})` } : undefined}>
          <span className="absolute inset-0 bg-gradient-to-b from-transparent from-30% to-black/60" />
          <span className="absolute inset-x-4 bottom-3 flex items-center gap-3 text-white">
            <BrandMark name={c.brand_name || ""} logo={c.brand_logo} size={44} />
            <span className="min-w-0">
              <span className="slab block text-lg leading-tight font-extrabold">{c.brand_name}</span>
              {tagline && <span className="block text-sm opacity-90">{tagline}</span>}
            </span>
          </span>
        </Link>
        <div className="p-4">
          {about?.trim() && (
            <>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-burgundy">{t.brand.storyLabel}</p>
              <p className="line-clamp-3 text-sm leading-relaxed">{about.replace(/\s+/g, " ")}</p>
            </>
          )}
          <div className={`flex gap-2 ${about?.trim() ? "mt-4" : ""}`}>
            <Link href={`/brands/${c.brand_slug}?from=${c.slug}`} className="btn flex-1 py-2.5 text-sm">
              {about?.trim() ? t.brand.readMore : t.brand.profile} <Arrow />
            </Link>
            {instagramHandle(c.brand_instagram || "") && (
              <a href={`/brands/${c.brand_slug}/go?to=instagram`} target="_blank" rel="noopener" className="btn-outline btn-sm gap-1.5">
                <span className="inline-block h-3.5 w-3.5 rounded bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7]" />
                {t.brand.follow}
              </a>
            )}
          </div>
        </div>
      </section>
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
