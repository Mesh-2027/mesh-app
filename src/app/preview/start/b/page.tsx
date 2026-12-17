import Link from "next/link";
import { SPOTS } from "../demo";
import { DemoWallet, SpotCard, SpotLogo } from "../parts";
import { SpotsMap } from "@/components/SpotsMap";

const MAP_SPOTS = SPOTS.map((s) => ({ slug: s.slug, name: s.name, lat: s.lat, lng: s.lng, sub: `${s.disc} · ${s.district}` }));

// Variant B: the spots are the stage. Map + big spot cards first, the wallet explains the "one card for all studios" part.
export default function VariantB() {
  return (
    <div className="space-y-14">
      <section className="-mx-4 bg-sky px-4 pt-8 pb-8">
        <p className="kicker">The Munich Circuit · Januar bis März 2027</p>
        <h1 className="mt-3 text-4xl leading-tight font-extrabold sm:text-5xl">
          {SPOTS.length} Studios. 1 Wallet. <span className="text-burgundy">Dein Circuit durch München.</span>
        </h1>
        <p className="mt-4 max-w-xl text-lg">Der healthy pub crawl: Probier Münchens beste Studios und Run Clubs aus und sammle die Stempel auf einer Karte.</p>
        <div className="mt-6 flex -space-x-2">
          {SPOTS.map((s) => <SpotLogo key={s.slug} spot={s} size={44} ring />)}
        </div>
        <Link href="/signup" className="btn mt-7 w-full py-4 text-lg sm:w-auto">Jetzt kostenlos mitmachen</Link>
      </section>

      <section>
        <p className="kicker">Partner-Spots</p>
        <h2 className="mt-2 mb-4 text-2xl font-bold">Hier geht deine Route lang</h2>
        <SpotsMap spots={MAP_SPOTS} linkLabel="Profil ansehen" height={300} />
        <div className="-mx-4 mt-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2">
          {SPOTS.map((s) => <SpotCard key={s.slug} spot={s} big />)}
        </div>
      </section>

      <section className="-mx-4 bg-paper px-4 py-10">
        <p className="kicker">Deine Wallet</p>
        <h2 className="mt-2 mb-2 text-2xl font-bold">Eine Karte für alle Studios</h2>
        <p className="mb-6 max-w-xl text-sm text-neutral-600">Deine Wallet sammelt die Stempel aus allen Spots. Jede Marke hat ihre eigene Challenge, du kannst bei mehreren gleichzeitig mitmachen.</p>
        <div className="grid items-center gap-8 sm:grid-cols-2">
          <DemoWallet />
          <ul className="space-y-4 text-sm">
            {[
              ["🏷️", "Jeder Stempel trägt das Logo des Spots", "So siehst du auf einen Blick, wo du schon warst."],
              ["📍", "Mindestens 3 verschiedene Spots", "Die Challenge schickt dich bewusst in neue Studios."],
              ["🎁", "Gutschein direkt auf der Karte", "6 Stempel voll? Dein Code ist sofort da."],
            ].map(([i, t, d]) => (
              <li key={t} className="flex gap-3">
                <span className="text-2xl" aria-hidden>{i}</span>
                <span><b className="block">{t}</b><span className="text-neutral-600">{d}</span></span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="-mx-4 bg-burgundy px-4 py-10 text-center text-white">
        <h2 className="text-2xl font-extrabold">Mach mit beim Munich Circuit</h2>
        <Link href="/signup" className="mt-5 inline-flex rounded-xl bg-white px-6 py-4 text-lg font-semibold text-burgundy">Jetzt kostenlos mitmachen</Link>
      </section>
    </div>
  );
}
