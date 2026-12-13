/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { currentUser, track } from "@/lib/auth";
import { brandStats, getBrandBySlug, listBrandChallenges, listBrandMedia, listBrandProducts } from "@/lib/data";
import { fill, getT, loc } from "@/lib/i18n";
import { userOverview } from "@/lib/progress";
import { instagramHandle } from "@/lib/instagram";
import { BrandMark } from "@/components/BrandMark";

export const dynamic = "force-dynamic";

type Tab = "challenge" | "gallery" | "products" | "story";

export async function generateMetadata({ params }: PageProps<"/brands/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const b = await getBrandBySlug(slug);
  return b ? { title: `${b.name} · The Munich Circuit`, description: b.tagline_de || undefined } : {};
}

// Public brand profile (like an Instagram profile): cover, logo, Instagram + shop, optional numbers,
// and tabs for the brand's challenge, photo gallery, shop products and story.
export default async function BrandProfile({ params, searchParams }: PageProps<"/brands/[slug]">) {
  const { slug } = await params;
  const sp = await searchParams;
  const b = await getBrandBySlug(slug);
  if (!b) notFound();
  const { t, lang } = await getT();
  const user = await currentUser();
  const [media, products, challenges, stats] = await Promise.all([
    listBrandMedia(b.id),
    listBrandProducts(b.id, true),
    listBrandChallenges(b.id),
    b.show_stats ? brandStats(b.id) : null,
  ]);
  const joined = user ? (await userOverview(user.id)).joined : [];
  const cover = media.find((m) => m.kind === "cover");
  const photos = media.filter((m) => m.kind === "photo");
  const story = lang === "en" && b.about_en.trim() ? b.about_en : b.about_de;
  const tagline = lang === "en" && b.tagline_en.trim() ? b.tagline_en : b.tagline_de;
  const handle = instagramHandle(b.instagram);

  const available: Tab[] = ["challenge"];
  if (photos.length) available.push("gallery");
  if (products.length) available.push("products");
  if (story.trim()) available.push("story");
  const tab: Tab = available.includes(sp.tab as Tab) ? (sp.tab as Tab) : "challenge";
  // Came from a challenge page? Offer the way back (and keep it while switching tabs).
  const from = typeof sp.from === "string" ? challenges.find((c) => c.slug === sp.from) : undefined;
  const back = from ? { href: `/challenges/${from.slug}`, label: fill(t.brand.backTo, { title: loc(from, "title", lang) }) } : user ? { href: "/me/challenges", label: t.me.allChallenges } : { href: "/", label: t.brand.backHome };
  const tabHref = (k: Tab) => {
    const q = new URLSearchParams();
    if (k !== "challenge") q.set("tab", k);
    if (from) q.set("from", from.slug);
    const qs = q.toString();
    return `/brands/${b.slug}${qs ? `?${qs}` : ""}`;
  };
  if (tab === "challenge") await track(user?.id ?? null, "brand_view", { brand: b.slug });

  const price = (p: (typeof products)[number]) =>
    p.price == null ? "" : new Intl.NumberFormat(lang === "en" ? "en-GB" : "de-DE", { style: "currency", currency: p.currency || "EUR" }).format(Number(p.price));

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
            <div className="grid grid-cols-3 gap-1.5">
              {photos.map((m) => (
                <a key={m.id} href={`/brands/${b.slug}/media/${m.id}`} target="_blank" rel="noopener" className="block aspect-square overflow-hidden rounded-lg bg-neutral-100">
                  <img src={`/brands/${b.slug}/media/${m.id}`} alt="" loading="lazy" className="h-full w-full object-cover" />
                </a>
              ))}
            </div>
          )}

          {tab === "products" && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {products.map((p) => (
                <a key={p.id} href={`/brands/${b.slug}/go?to=product&id=${p.id}`} target="_blank" rel="noopener" className="overflow-hidden rounded-2xl border border-neutral-200 bg-white transition hover:border-burgundy">
                  <div className="aspect-square bg-neutral-50">
                    {(p.has_image || p.image_url) && (
                      <img src={p.has_image ? `/brands/${b.slug}/product/${p.id}` : p.image_url} alt={p.name} loading="lazy" className="h-full w-full object-contain" />
                    )}
                  </div>
                  <div className="p-3">
                    <p className="line-clamp-2 text-sm font-bold leading-snug">{p.name}</p>
                    {p.price != null && <p className="mt-0.5 text-sm text-neutral-600">{price(p)}</p>}
                    <p className="mt-2 text-xs font-bold text-burgundy">{t.brand.toShop} ↗</p>
                  </div>
                </a>
              ))}
            </div>
          )}

          {tab === "story" && (
            <div className="card">
              <h2 className="mb-3 font-bold">{fill(t.brand.storyTitle, { brand: b.name })}</h2>
              <p className="whitespace-pre-line text-sm leading-relaxed">{story}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
