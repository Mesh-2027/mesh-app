import Link from "next/link";
import { SPOTS, CHALLENGES } from "../demo";
import { DemoCard, Phone, SpotLogo, StampDemo } from "../parts";

const [P, R, K] = [SPOTS[0], SPOTS[1], SPOTS[2]];

// Mini route map: three spots, connected by a dotted line.
function RouteMap() {
  const pts = [[40, 40], [150, 75], [95, 150]];
  return (
    <svg viewBox="0 0 200 190" className="w-full rounded-xl bg-sky-light">
      <path d="M0 120 C60 100 120 140 200 110" stroke="#bcd8f1" strokeWidth="14" fill="none" />
      <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke="#a3243b" strokeWidth="2.5" strokeDasharray="5 5" />
      {pts.map(([x, y], i) => {
        const s = [P, R, K][i];
        return (
          <g key={s.slug}>
            <circle cx={x} cy={y} r="15" fill={s.color} stroke="#fff" strokeWidth="3" />
            <text x={x} y={y + 4} textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff">{s.short}</text>
          </g>
        );
      })}
    </svg>
  );
}

// Variant C: the customer journey in four phone screens, then a big wall of all spots, then try it yourself.
export default function VariantC() {
  return (
    <div className="space-y-14">
      <section className="-mx-4 bg-sky px-4 pt-8 pb-10">
        <p className="kicker">The Munich Circuit · Jan bis März 2027</p>
        <h1 className="mt-3 text-4xl leading-tight font-extrabold sm:text-5xl">
          Der healthy pub crawl <span className="text-burgundy">durch Münchens Studios</span>
        </h1>
        <p className="mt-4 max-w-xl text-lg">Eine Wallet für die ganze Stadt: Du ziehst von Studio zu Studio, sammelst Stempel und holst dir am Ende deinen Gutschein.</p>
        <Link href="/signup" className="btn mt-7 w-full py-4 text-lg sm:w-auto">Jetzt kostenlos mitmachen</Link>
      </section>

      <section>
        <p className="kicker">So läuft&apos;s</p>
        <h2 className="mt-2 mb-5 text-2xl font-bold">Deine Challenge in 4 Schritten</h2>
        <div className="-mx-4 flex snap-x gap-5 overflow-x-auto px-4 pb-4">
          <div className="snap-start">
            <Phone label="1 · Challenge deiner Marke wählen">
              <p className="slab mb-3 text-sm font-bold">Alle Challenges</p>
              <div className="space-y-2">
                {CHALLENGES.map((c) => (
                  <div key={c.brand} className={`rounded-xl p-3 text-white ${c.color}`}>
                    <p className="text-[10px] uppercase tracking-widest text-white/70">{c.brand}</p>
                    <p className="slab text-sm font-bold">{c.title}</p>
                    <p className="mt-1 text-[11px]">🎁 {c.reward}</p>
                  </div>
                ))}
              </div>
            </Phone>
          </div>
          <div className="snap-start">
            <Phone label={`2 · Stempel holen bei ${P.name}`}>
              <div className="flex flex-col items-center pt-4 text-center">
                <span className="animate-[stamp-in_.5s_ease-out]"><SpotLogo spot={P} size={84} /></span>
                <p className="slab mt-4 text-xl font-extrabold">Stempel geholt!</p>
                <p className="text-xs text-neutral-600">{P.name} · {P.district}</p>
                <DemoCard challenge={CHALLENGES[0]} stamps={[P]} compact className="mt-5 w-full scale-90" />
              </div>
            </Phone>
          </div>
          <div className="snap-start">
            <Phone label="3 · Weiter zum nächsten Spot">
              <p className="slab mb-2 text-sm font-bold">Deine Route</p>
              <RouteMap />
              <DemoCard challenge={CHALLENGES[0]} stamps={[P, R, K, R]} compact className="mt-3 scale-95" />
            </Phone>
          </div>
          <div className="snap-start">
            <Phone label="4 · Gutschein auf der Karte">
              <p className="slab mb-3 text-sm font-bold">Meine Challenges</p>
              <DemoCard challenge={CHALLENGES[0]} stamps={[P, R, K, R, P, SPOTS[3]]} className="!p-4" />
            </Phone>
          </div>
        </div>
      </section>

      <section>
        <p className="kicker">Partner-Spots</p>
        <h2 className="mt-2 mb-2 text-2xl font-bold">Die Stationen deines Circuits</h2>
        <p className="mb-6 text-sm text-neutral-600">Jeder dieser Spots ist ein Stempel auf deiner Karte.</p>
        <ul className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-4">
          {SPOTS.map((s) => (
            <li key={s.slug} className="flex flex-col items-center text-center">
              <SpotLogo spot={s} size={76} />
              <p className="mt-2 text-sm leading-tight font-bold">{s.name}</p>
              <p className="text-xs text-neutral-600">{s.disc} · {s.district}</p>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-center text-sm"><Link href="/spots" className="font-medium text-burgundy underline">Alle Spots auf der Karte →</Link></p>
      </section>

      <section className="-mx-4 bg-paper px-4 py-10">
        <p className="kicker text-center">Probier&apos;s aus</p>
        <h2 className="mt-2 mb-6 text-center text-2xl font-bold">Füll deine erste Karte</h2>
        <StampDemo />
      </section>

      <section className="-mx-4 bg-burgundy px-4 py-10 text-center text-white">
        <h2 className="text-2xl font-extrabold">Mach mit beim Munich Circuit</h2>
        <Link href="/signup" className="mt-5 inline-flex rounded-xl bg-white px-6 py-4 text-lg font-semibold text-burgundy">Jetzt kostenlos mitmachen</Link>
      </section>
    </div>
  );
}
