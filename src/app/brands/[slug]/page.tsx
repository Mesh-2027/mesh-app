/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { currentUser, track } from "@/lib/auth";
import { brandStats, getBrandBySlug, listBrandChallenges, listBrandMedia } from "@/lib/data";
import { fill, getT, loc } from "@/lib/i18n";
import { userOverview } from "@/lib/progress";
import { instagramHandle } from "@/lib/instagram";
import { BrandMark } from "@/components/BrandMark";
import { GalleryGrid } from "@/components/GalleryGrid";

export const dynamic = "force-dynamic";

type Tab = "info" | "gallery" | "challenge";

export async function generateMetadata({ params }: PageProps<"/brands/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const b = await getBrandBySlug(slug);
  return b ? { title: `${b.name} · The Munich Circuit`, description: b.tagline_de || undefined } : {};
}

// Public brand profile (like an Instagram profile): cover, logo, Instagram + shop, optional numbers,
// and tabs for the brand's info, photo gallery and challenge.
export default async function BrandProfile({ params, searchParams }: PageProps<"/brands/[slug]">) {
  const { slug } = await params;
  const sp = await searchParams;
  const b = await getBrandBySlug(slug);
  if (!b) notFound();
  const { t, lang } = await getT();
  const user = await currentUser();
  const [media, challenges, stats] = await Promise.all([
    listBrandMedia(b.id),
    listBrandChallenges(b.id),
    b.show_stats ? brandStats(b.id) : null,
  ]);
  const joined = user ? (await userOverview(user.id)).joined : [];
  const cover = media.find((m) => m.kind === "cover");
  const photos = media.filter((m) => m.kind === "photo");
  const story = lang === "en" && b.about_en.trim() ? b.about_en : b.about_de;
  const tagline = lang === "en" && b.tagline_en.trim() ? b.tagline_en : b.tagline_de;
  const handle = instagramHandle(b.instagram);

  // Tab order (Patrick, Dec 14): Info first, Challenge last. The first tab is the default.
  const available: Tab[] = [];
  const tags = (b.tags || []).filter((k) => k in t.brandTags);
  if (story.trim() || tags.length) available.push("info");
  if (photos.length) available.push("gallery");
  available.push("challenge");
  const asked = sp.tab === "story" ? "info" : sp.tab; // old links
  const tab: Tab = available.includes(asked as Tab) ? (asked as Tab) : available[0];
  // Came from a challenge page? Offer the way back (and keep it while switching tabs).
  const from = typeof sp.from === "string" ? challenges.find((c) => c.slug === sp.from) : undefined;
  const back = from ? { href: `/challenges/${from.slug}`, label: fill(t.brand.backTo, { title: loc(from, "title", lang) }) } : user ? { href: "/me/challenges", label: t.me.allChallenges } : { href: "/", label: t.brand.backHome };
  const tabHref = (k: Tab) => {
    const q = new URLSearchParams();
    if (k !== available[0]) q.set("tab", k);
    if (from) q.set("from", from.slug);
    const qs = q.toString();
    return `/brands/${b.slug}${qs ? `?${qs}` : ""}`;
  };
  if (!sp.tab) await track(user?.id ?? null, "brand_view", { brand: b.slug });

  return (
    <div className="-mx-4 -mt-6 sm:mx-0 sm:mt-0">
      <div className="px-4 py-3 sm:px-0 sm:pt-0">
        <Link href={back.href} className="text-sm underline">← {back.label}</Link>
      </div>
      <div
        className="h-36 bg-gradient-to-br from-sky to-sky-light bg-cover bg-center sm:h-48 sm:rounded-3xl"
        style={cover ? { backgroundImage: `url(/brands/${b.slug}/media/${cover.id})` } : undefined}
      />
      <div className="px-4 sm:px-0">
        <div className="-mt-9 flex items-end justify-between gap-3">
          <span className="rounded-xl bg-white p-1 shadow-sm"><BrandMark name={b.name} logo={b.logo} size={72} /></span>
          <div className="flex flex-wrap justify-end gap-2 pb-1">
            {handle && (
              <a href={`/brands/${b.slug}/go?to=instagram`} target="_blank" rel="noopener" className="btn-outline btn-sm gap-1.5 bg-white">
                <span className="inline-block h-3.5 w-3.5 rounded bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7]" />
                {t.brand.instagram}
              </a>
            )}
            {b.website && <a href={`/brands/${b.slug}/go?to=shop`} target="_blank" rel="noopener" className="btn-outline btn-sm bg-white">{t.brand.shop} ↗</a>}
          </div>
        </div>
        <h1 className="mt-3 text-3xl font-extrabold">{b.name}</h1>
        {(tagline || handle) && (
          <p className="mt-1 text-sm text-neutral-600">{[tagline, handle && `@${handle}`].filter(Boolean).join(" · ")}</p>
        )}
        {stats && (
          <div className="mt-4 grid grid-cols-3 border-y border-neutral-200 py-3 text-center text-xs text-neutral-600">
            <div><b className="slab block text-lg text-ink">{stats.members.toLocaleString("de-DE")}</b>{t.brand.members}</div>
            <div><b className="slab block text-lg text-ink">{stats.stamps.toLocaleString("de-DE")}</b>{t.brand.stamps}</div>
            <div><b className="slab block text-lg text-ink">{stats.spots}</b>{t.brand.spots}</div>
          </div>
        )}

        <nav className="mt-4 flex border-b border-neutral-200 text-sm font-semibold">
          {available.map((k) => (
            <Link
              key={k}
              href={tabHref(k)}
              replace
              scroll={false}
              className={`flex-1 border-b-[3px] py-2.5 text-center ${tab === k ? "border-burgundy text-burgundy" : "border-transparent text-neutral-500 hover:text-ink"}`}
            >
              {t.brand.tabs[k]}
            </Link>
          ))}
        </nav>

        <div className="py-5">
          {tab === "challenge" && (
            <div className="space-y-4">
              {challenges.length === 0 && <p className="text-sm text-neutral-600">{fill(t.brand.noChallenge, { brand: b.name })}</p>}
              {challenges.length > 0 && !user && (
                <div className="rounded-3xl bg-burgundy p-5 text-white">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-70">{t.brand.challenge}</p>
                  <p className="slab mt-1 text-lg font-bold">{fill(t.brand.teaserTitle, { brand: b.name })}</p>
                  <p className="mt-1 text-sm opacity-85">{t.brand.teaserText}</p>
                  <Link href={`/signup?next=${encodeURIComponent(`/brands/${b.slug}`)}`} className="mt-4 block rounded-xl bg-white py-3 text-center font-extrabold text-burgundy">
                    {t.brand.teaserCta} →
                  </Link>
                </div>
              )}
              {user &&
                challenges.map((c) => {
                  const mine = joined.find((j) => j.challenge.id === c.id);
                  const reward = loc(c, "voucher_text", lang);
                  return (
                    <div key={c.id} className="rounded-3xl bg-burgundy p-5 text-white">
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-70">{t.brand.challenge}</p>
                      <p className="slab mt-1 text-lg font-bold">{loc(c, "title", lang)}</p>
                      <p className="mt-1 text-sm opacity-85">{fill(t.brand.rulesShort, { n: String(c.stamps_required), s: String(c.min_spots) })}</p>
                      <Link href={`/challenges/${c.slug}`} className="mt-4 block rounded-xl bg-white py-3 text-center font-extrabold text-burgundy">
                        {mine ? t.brand.toCard : reward ? `${t.brand.join} · ${reward}` : t.brand.join} →
                      </Link>
                    </div>
                  );
                })}
            </div>
          )}

          {tab === "gallery" && (
            <GalleryGrid urls={photos.map((m) => `/brands/${b.slug}/media/${m.id}`)} closeLabel={t.brand.close} />
          )}

          {tab === "info" && (
            <div className="space-y-4">
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {tags.map((k) => (
                    <span key={k} className="rounded-full bg-sky px-3 py-1.5 text-sm font-semibold text-ink">{t.brandTags[k as keyof typeof t.brandTags]}</span>
                  ))}
                </div>
              )}
              {story.trim() && (
                <div className="card">
                  <h2 className="mb-3 font-bold">{fill(t.brand.storyTitle, { brand: b.name })}</h2>
                  <p className="whitespace-pre-line text-sm leading-relaxed">{story}</p>
                </div>
              )}
              {photos.length > 0 && (
                <div>
                  <div className="grid grid-cols-3 gap-2">
                    {photos.slice(0, 3).map((m) => (
                      <Link key={m.id} href={tabHref("gallery")} replace scroll={false} className="block aspect-square overflow-hidden rounded-xl bg-neutral-100">
                        <img src={`/brands/${b.slug}/media/${m.id}`} alt="" className="h-full w-full object-cover" loading="lazy" />
                      </Link>
                    ))}
                  </div>
                  <Link href={tabHref("gallery")} replace scroll={false} className="mt-2 inline-block text-sm font-semibold text-burgundy underline">{t.brand.allPhotos}</Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
