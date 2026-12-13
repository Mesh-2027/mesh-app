import Link from "next/link";
import { getT } from "@/lib/i18n";
import { listBrands, listChallenges, listStudios } from "@/lib/data";
import { currentUser } from "@/lib/auth";
import { mapsUrl } from "@/lib/url";
import { BrandMark } from "@/components/BrandMark";

export default async function Home() {
  const { t } = await getT();
  const [studios, brands, challenges, user] = await Promise.all([listStudios(), listBrands(), listChallenges(), currentUser()]);
  const activeBrandIds = new Set(challenges.map((c) => c.brand_id));
  const shownBrands = brands.filter((b) => b.show_on_home && b.active && activeBrandIds.has(b.id));

  return (
    <div className="space-y-14">
      <section className="-mx-4 -mt-6 bg-sky px-4 pt-10 pb-12">
        <p className="kicker">{t.home.when}</p>
        <h1 className="mt-3 text-4xl leading-tight font-extrabold sm:text-5xl">
          The Munich Circuit – <span className="text-burgundy">the healthy pub crawl</span>
        </h1>
        <p className="mt-4 max-w-xl text-lg">{t.home.lead}</p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link href={user ? "/me" : "/signup"} className="btn py-4 text-lg">{user ? t.nav.myCircuit : t.home.cta}</Link>
          {!user && <Link href="/login" className="btn-outline">{t.home.haveAccount}</Link>}
        </div>
      </section>

      <section>
        <h2 className="mb-5 text-2xl font-bold">{t.home.howTitle}</h2>
        <ol className="grid gap-4 sm:grid-cols-3">
          {t.home.steps.map((s, i) => (
            <li key={i} className="card">
              <span className="slab flex h-9 w-9 items-center justify-center rounded-full bg-burgundy font-bold text-white">{i + 1}</span>
              <h3 className="mt-3 font-bold">{s.t}</h3>
              <p className="mt-1 text-sm text-neutral-600">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      {shownBrands.length > 0 && (
        <section>
          <h2 className="mb-2 text-2xl font-bold">{t.home.brandsTitle}</h2>
          <p className="mb-5 text-sm text-neutral-600">{t.home.brandsNote}</p>
          <div className="flex flex-wrap items-center gap-6">
            {shownBrands.map((b) => (
              <Link key={b.id} href={`/brands/${b.slug}`} aria-label={b.name} className="transition hover:opacity-80"><BrandMark name={b.name} logo={b.logo} size={48} /></Link>
            ))}
          </div>
        </section>
      )}

      <section id="spots">
        <h2 className="mb-2 text-2xl font-bold">{t.home.spotsTitle}</h2>
        <p className="mb-5 text-sm text-neutral-600">{t.home.spotsNote} <Link href="/spots" className="font-medium text-burgundy underline">{t.spots.title} →</Link></p>
        <ul className="grid gap-3 sm:grid-cols-2">
          {studios.map((s) => (
            <li key={s.id} className="card flex items-start justify-between gap-3">
              <div>
                <Link href={`/spots/${s.slug}`} className="font-bold underline-offset-2 hover:underline">{s.name}</Link>
                <p className="text-sm text-neutral-600">{s.address}</p>
                <p className="mt-1 text-xs font-medium text-burgundy">{s.disciplines.map((d) => t.disc[d] || d).join(" · ")}</p>
              </div>
              <a href={mapsUrl(s.address || s.name)} target="_blank" rel="noopener" className="shrink-0 rounded-lg bg-sky-light px-3 py-1.5 text-sm font-medium">
                📍 {t.home.map}
              </a>
            </li>
          ))}
        </ul>
      </section>

      {!user && (
        <section className="-mx-4 bg-burgundy px-4 py-10 text-center text-white">
          <h2 className="text-2xl font-extrabold">{t.auth.signupTitle}</h2>
          <Link href="/signup" className="mt-5 inline-flex rounded-xl bg-white px-6 py-4 text-lg font-semibold text-burgundy">{t.home.cta}</Link>
        </section>
      )}
    </div>
  );
}
