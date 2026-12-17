/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Arrow } from "@/components/Arrow";
import { cookies } from "next/headers";
import { fill, getT, loc } from "@/lib/i18n";
import { listBrandCovers, listBrands, listChallenges, listStudios } from "@/lib/data";
import { currentUser } from "@/lib/auth";
import { BrandMark } from "@/components/BrandMark";
import { StampMark } from "@/components/StampMark";
import { SpotsMap } from "@/components/SpotsMap";

// Screenshots of the real app (demo data), cropped to the part each step is about.
// Design preview: the blue/pink palette has its own screenshots so they match the page colours.
const stepImages = (palette?: string) => [1, 2, 3].map((n) => (palette === "zero" ? `/home/step${n}-zero.webp` : `/home/step${n}.webp`));

// Start page, written for visitors and for studios scanning our QR code: brands and spots get a big stage,
// and the steps show that one wallet holds all challenges across all studios.
export default async function Home() {
  const { t, lang } = await getT();
  const STEP_IMAGES = stepImages((await cookies()).get("mc_palette")?.value);
  const [studios, brands, challenges, covers, user] = await Promise.all([listStudios(), listBrands(), listChallenges(), listBrandCovers(), currentUser()]);
  const activeBrandIds = new Set(challenges.map((c) => c.brand_id));
  const shownBrands = brands.filter((b) => b.show_on_home && b.active && activeBrandIds.has(b.id));
  const coverOf = new Map(covers.map((c) => [c.brand_id, c.id]));
  const mapSpots = studios
    .filter((s) => s.lat != null && s.lng != null)
    .map((s) => ({ slug: s.slug, name: s.name, lat: s.lat!, lng: s.lng!, sub: [s.disciplines.map((d) => t.disc[d] || d).join(" · "), s.district].filter(Boolean).join(" · ") }));
  const stamp = (s: (typeof studios)[number]) => ({ studio_name: s.name, studio_slug: s.slug, studio_has_logo: s.has_logo, studio_has_photo: s.has_photo });

  return (
    <div className="space-y-14">
      <section className="-mx-4 -mt-6 bg-sky px-4 pt-10 pb-12">
        <p className="kicker">{t.home.when}</p>
        <h1 className="mt-3 text-4xl leading-tight font-extrabold sm:text-5xl">
          {t.home.heroA}<span className="text-burgundy">{t.home.heroB}</span>
        </h1>
        <p className="mt-4 max-w-xl text-lg">{t.home.lead}</p>
        <p className="mt-2 max-w-xl text-sm text-neutral-700">{t.home.analogy}</p>

        <div className="mt-6 space-y-4">
          {shownBrands.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-bold tracking-widest text-neutral-600 uppercase">{t.home.onBoard}</p>
              <div className="flex flex-wrap gap-2">
                {shownBrands.map((b) => (
                  <Link key={b.id} href={`/brands/${b.slug}`} className="flex items-center gap-2 rounded-2xl bg-white py-1.5 pr-4 pl-1.5 shadow-sm transition hover:shadow-md">
                    <BrandMark name={b.name} logo={b.logo} size={40} />
                    {b.logo && <span className="slab font-bold">{b.name}</span>}
                  </Link>
                ))}
              </div>
            </div>
          )}
          {studios.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-bold tracking-widest text-neutral-600 uppercase">{fill(t.home.inSpots, { n: String(studios.length) })}</p>
              <div className="flex flex-wrap -space-x-2">
                {studios.map((s) => (
                  <Link key={s.id} href={`/spots/${s.slug}`} aria-label={s.name} className="w-11 transition hover:z-10 hover:-translate-y-0.5">
                    <StampMark stamp={stamp(s)} className="bg-white text-ink ring-2 ring-white" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link href={user ? "/me" : "/signup"} className="btn py-4 text-lg">{user ? t.nav.myCircuit : t.home.cta}</Link>
          {!user && <Link href="/login" className="btn-outline">{t.home.haveAccount}</Link>}
        </div>
      </section>

      <section>
        <h2 className="mb-5 text-2xl font-bold">{t.home.howTitle}</h2>
        <ol className="grid gap-4 sm:grid-cols-3">
          {t.home.steps.map((s, i) => (
            <li key={i} className="card flex flex-col overflow-hidden !p-0">
              <div className="p-5 pb-4">
                <span className="slab flex h-9 w-9 items-center justify-center rounded-full bg-burgundy font-bold text-white">{i + 1}</span>
                <h3 className="mt-3 font-bold">{s.t}</h3>
                <p className="mt-1 text-sm text-neutral-600">{s.d}</p>
              </div>
              <div className="mt-auto bg-sky-light px-5 pt-5">
                <img src={STEP_IMAGES[i]} alt={s.t} loading="lazy" className="w-full rounded-t-2xl shadow-[0_-2px_12px_rgba(0,0,0,0.12)]" />
              </div>
            </li>
          ))}
        </ol>
      </section>

      {shownBrands.length > 0 && (
        <section className="-mx-4 bg-paper px-4 py-10">
          <p className="kicker">{t.home.brandsKicker}</p>
          <h2 className="mt-2 mb-2 text-2xl font-bold">{t.home.brandsTitle}</h2>
          <p className="mb-6 max-w-xl text-sm text-neutral-600">{t.home.brandsNote}</p>
          <div className="grid gap-4 sm:grid-cols-3">
            {shownBrands.map((b) => {
              const cover = coverOf.get(b.id);
              const tag = (b.tags || []).find((k) => k in t.brandTags);
              const text = loc(b, "tagline", lang) || loc(b, "about", lang);
              return (
                <Link key={b.id} href={`/brands/${b.slug}`} className="group overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm transition hover:shadow-md">
                  <div
                    className="relative h-24 bg-gradient-to-br from-burgundy to-[#c95a6d] bg-cover bg-center"
                    style={cover ? { backgroundImage: `url(/brands/${b.slug}/media/${cover})` } : undefined}
                  >
                    <span className="absolute -bottom-8 left-5 rounded-2xl border-4 border-white bg-white shadow-md">
                      <BrandMark name={b.name} logo={b.logo} size={72} />
                    </span>
                    {tag && <span className="absolute top-3 right-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-ink">{t.brandTags[tag as keyof typeof t.brandTags]}</span>}
                  </div>
                  <div className="px-5 pt-10 pb-5">
                    <p className="slab text-2xl font-extrabold">{b.name}</p>
                    {text && <p className="line-clamp-2 text-sm text-neutral-600">{text}</p>}
                    <span className="mt-3 inline-block text-sm font-semibold text-burgundy group-hover:underline">{t.home.profile} <Arrow /></span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {studios.length > 0 && (
        <section id="spots">
          <p className="kicker">{t.home.spotsKicker}</p>
          <h2 className="mt-2 mb-2 text-2xl font-bold">{t.home.spotsTitle}</h2>
          <p className="mb-4 text-sm text-neutral-600">{t.home.spotsNote}</p>
          {mapSpots.length > 0 && <SpotsMap spots={mapSpots} linkLabel={t.spots.profile} height={300} />}
          <div className="-mx-4 mt-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2">
            {studios.map((s) => (
              <Link key={s.id} href={`/spots/${s.slug}`} className="w-64 shrink-0 snap-start overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm transition hover:shadow-md">
                <div className="relative h-32 bg-gradient-to-br from-ink to-[#3a3a40]">
                  {s.has_photo && <img src={`/spots/${s.slug}/photo`} alt="" loading="lazy" className="h-full w-full object-cover" />}
                  {s.district && <span className="absolute bottom-2 left-3 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-semibold text-ink">{s.district}</span>}
                </div>
                <div className="flex items-start gap-3 p-3">
                  <span className="w-9 shrink-0"><StampMark stamp={stamp(s)} className="bg-burgundy text-white" /></span>
                  <div className="min-w-0">
                    <p className="truncate font-bold leading-tight">{s.name}</p>
                    <p className="truncate text-xs font-medium text-burgundy">{s.disciplines.map((d) => t.disc[d] || d).join(" · ")}</p>
                    {loc(s, "offer", lang) && <p className="mt-1 line-clamp-2 text-xs text-neutral-600">{loc(s, "offer", lang)}</p>}
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <p className="mt-4 text-sm"><Link href="/spots" className="font-medium text-burgundy underline">{t.home.allSpots} <Arrow /></Link></p>
        </section>
      )}

      {!user && (
        <section className="-mx-4 bg-burgundy px-4 py-10 text-center text-white">
          <h2 className="text-2xl font-extrabold">{t.auth.signupTitle}</h2>
          <Link href="/signup" className="mt-5 inline-flex rounded-xl bg-white px-6 py-4 text-lg font-semibold text-burgundy">{t.home.cta}</Link>
        </section>
      )}
    </div>
  );
}
