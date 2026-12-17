/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { SPOTS, CHALLENGES } from "../demo";
import { SpotCard, SpotLogo } from "../parts";
import { SpotsMap } from "@/components/SpotsMap";

const MAP_SPOTS = SPOTS.map((s) => ({ slug: s.slug, name: s.name, lat: s.lat, lng: s.lng, sub: `${s.disc} · ${s.district}` }));

// Real app screenshots (local demo database, fictional spots and brands).
const STEPS = [
  { img: "/preview/1-challenges.webp", t: "Challenge wählen", d: "Jede Marke hat ihre eigene Challenge. Du kannst bei mehreren gleichzeitig mitmachen." },
  { img: "/preview/2-checkin.webp", t: "Im Studio Stempel holen", d: "QR-Code am Empfang scannen und wählen, auf welche Karte der Stempel kommt." },
  { img: "/preview/3-wallet.webp", t: "Alles in einer Wallet", d: "Deine Karten sammeln Stempel aus allen Studios, jeder mit dem Logo des Spots." },
  { img: "/preview/4-voucher.webp", t: "Gutschein freischalten", d: "6 Stempel bei mindestens 3 verschiedenen Spots, und der Gutschein ist auf deiner Karte." },
];

// Variant D: real app screens, brands as "who's in" (no offers yet), spots like in B (logo row, map, big cards).
export default function VariantD() {
  return (
    <div className="space-y-14">
      <section className="-mx-4 bg-sky px-4 pt-8 pb-10">
        <p className="kicker">The Munich Circuit · Jan bis März 2027</p>
        <h1 className="mt-3 text-4xl leading-tight font-extrabold sm:text-5xl">
          Eine Wallet für <span className="text-burgundy">Münchens beste Studios</span>
        </h1>
        <p className="mt-4 max-w-xl text-lg">Probier neue Studios und Run Clubs aus, sammle bei jedem Besuch einen Stempel und schalte Gutscheine deiner Lieblingsmarken frei.</p>
        <p className="mt-2 max-w-xl text-sm text-neutral-700">Wie ein Pub Crawl, nur gesund: Du ziehst von Spot zu Spot, alle Stempel landen in einer Wallet.</p>
        <div className="mt-6 space-y-4">
          <div>
            <p className="mb-2 text-xs font-bold tracking-widest text-neutral-600 uppercase">Mit dabei</p>
            <div className="flex flex-wrap gap-2">
              {CHALLENGES.map((c) => (
                <span key={c.brand} className="flex items-center gap-2 rounded-2xl bg-white py-1.5 pr-4 pl-1.5 shadow-sm">
                  <span style={{ background: c.hex }} className="slab flex h-10 w-10 items-center justify-center rounded-xl text-sm font-extrabold text-white">{c.short}</span>
                  <span className="slab font-bold">{c.brand}</span>
                </span>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-bold tracking-widest text-neutral-600 uppercase">In {SPOTS.length} Studios & Run Clubs</p>
            <div className="flex -space-x-2">
              {SPOTS.map((s) => <SpotLogo key={s.slug} spot={s} size={44} ring />)}
            </div>
          </div>
        </div>
        <Link href="/signup" className="btn mt-7 w-full py-4 text-lg sm:w-auto">Jetzt kostenlos mitmachen</Link>
      </section>

      <section>
        <p className="kicker">So läuft&apos;s</p>
        <h2 className="mt-2 mb-5 text-2xl font-bold">So sieht das in der App aus</h2>
        <div className="-mx-4 flex snap-x gap-5 overflow-x-auto px-4 pb-4">
          {STEPS.map((s, i) => (
            <div key={s.img} className="w-[240px] shrink-0 snap-start">
              <div className="rounded-[2rem] bg-ink p-2 shadow-xl">
                <img src={s.img} alt={s.t} className="w-full rounded-[1.6rem]" />
              </div>
              <p className="mt-3 flex items-center gap-2 font-bold">
                <span className="slab flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-burgundy text-sm text-white">{i + 1}</span>
                {s.t}
              </p>
              <p className="mt-1 text-sm text-neutral-600">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="-mx-4 bg-paper px-4 py-10">
        <p className="kicker">Die Marken</p>
        <h2 className="mt-2 mb-2 text-2xl font-bold">Diese Marken sind dabei</h2>
        <p className="mb-6 max-w-xl text-sm text-neutral-600">Jede Marke hat ihre eigene Challenge. Welche das sind, siehst du nach der Anmeldung.</p>
        <div className="grid gap-4 sm:grid-cols-3">
          {CHALLENGES.map((c) => (
            <div key={c.brand} className="overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm">
              <div style={{ background: `linear-gradient(135deg, ${c.hex}, ${c.hex}bb)` }} className="relative h-20">
                <span style={{ background: c.hex }} className="slab absolute -bottom-8 left-5 flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-white text-2xl font-extrabold text-white shadow-md">{c.short}</span>
                <span className="absolute top-3 right-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-ink">{c.target}</span>
              </div>
              <div className="px-5 pt-10 pb-5">
                <p className="slab text-2xl font-extrabold">{c.brand}</p>
                <p className="text-sm text-neutral-600">{c.about}</p>
                <span className="mt-3 inline-block text-sm font-semibold text-burgundy">Profil ansehen →</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <p className="kicker">Partner-Spots</p>
        <h2 className="mt-2 mb-2 text-2xl font-bold">Hier sammelst du deine Stempel</h2>
        <p className="mb-4 text-sm text-neutral-600">Jeder dieser Spots ist ein Stempel auf deiner Karte.</p>
        <SpotsMap spots={MAP_SPOTS} linkLabel="Profil ansehen" height={300} />
        <div className="-mx-4 mt-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2">
          {SPOTS.map((s) => <SpotCard key={s.slug} spot={s} big />)}
        </div>
        <p className="mt-4 text-sm"><Link href="/spots" className="font-medium text-burgundy underline">Alle Spots auf der Karte →</Link></p>
      </section>

      <section className="-mx-4 bg-burgundy px-4 py-10 text-center text-white">
        <h2 className="text-2xl font-extrabold">Mach mit beim Munich Circuit</h2>
        <Link href="/signup" className="mt-5 inline-flex rounded-xl bg-white px-6 py-4 text-lg font-semibold text-burgundy">Jetzt kostenlos mitmachen</Link>
      </section>
    </div>
  );
}
