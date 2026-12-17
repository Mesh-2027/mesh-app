import Link from "next/link";
import { SPOTS, CHALLENGES } from "../demo";
import { StampDemo, SpotCard } from "../parts";

// Variant A: "Probier die Wallet aus". The hero is a live stamp card; the spots follow right after.
export default function VariantA() {
  return (
    <div className="space-y-14">
      <section className="-mx-4 bg-sky px-4 pt-8 pb-10">
        <p className="kicker">Januar bis März 2027 in München</p>
        <h1 className="mt-3 text-4xl leading-tight font-extrabold sm:text-5xl">
          Eine Wallet. <span className="text-burgundy">Alle Studios.</span>
        </h1>
        <p className="mt-4 max-w-xl text-lg">
          Sammle Stempel in Münchens besten Studios und Run Clubs, alle auf einer Karte. 6 Stempel bei mindestens 3 verschiedenen Spots = Gutschein deiner Lieblingsmarke.
        </p>
        <div className="mt-7">
          <StampDemo />
        </div>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link href="/signup" className="btn py-4 text-lg">Jetzt kostenlos mitmachen</Link>
        </div>
      </section>

      <section>
        <p className="kicker">Partner-Spots</p>
        <h2 className="mt-2 mb-2 text-2xl font-bold">Hier sammelst du deine Stempel</h2>
        <p className="mb-5 text-sm text-neutral-600">Jeder Spot hat seinen eigenen Stempel mit Logo. Neue Studios ausprobieren ist der Kern der Challenge.</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {SPOTS.map((s) => <SpotCard key={s.slug} spot={s} />)}
        </div>
        <p className="mt-4 text-sm"><Link href="/spots" className="font-medium text-burgundy underline">Alle Spots auf der Karte →</Link></p>
      </section>

      <section>
        <h2 className="mb-5 text-2xl font-bold">So funktioniert&apos;s</h2>
        <ol className="grid gap-4 sm:grid-cols-3">
          {[
            ["Challenge wählen", "Jede Marke hat ihre eigene Challenge. Du kannst bei mehreren gleichzeitig mitmachen."],
            ["Stempel holen", "QR-Code am Empfang scannen. Deine Wallet zeigt, welcher Spot dir noch fehlt."],
            ["Gutschein holen", "Karte voll? Der Gutschein erscheint direkt auf deiner Karte."],
          ].map(([t, d], i) => (
            <li key={i} className="card">
              <span className="slab flex h-9 w-9 items-center justify-center rounded-full bg-burgundy font-bold text-white">{i + 1}</span>
              <h3 className="mt-3 font-bold">{t}</h3>
              <p className="mt-1 text-sm text-neutral-600">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="mb-5 text-2xl font-bold">Challenges von</h2>
        <div className="flex flex-wrap gap-3">
          {CHALLENGES.map((c) => (
            <span key={c.brand} className="slab inline-flex h-12 items-center rounded-lg bg-sky-light px-3 font-bold uppercase tracking-wide">{c.brand}</span>
          ))}
        </div>
      </section>

      <section className="-mx-4 bg-burgundy px-4 py-10 text-center text-white">
        <h2 className="text-2xl font-extrabold">Mach mit beim Munich Circuit</h2>
        <Link href="/signup" className="mt-5 inline-flex rounded-xl bg-white px-6 py-4 text-lg font-semibold text-burgundy">Jetzt kostenlos mitmachen</Link>
      </section>
    </div>
  );
}
