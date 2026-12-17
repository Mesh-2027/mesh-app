"use client";
import { useState, type ReactNode } from "react";
import { GiftIcon } from "@/components/GiftIcon";
import { SPOTS, CHALLENGES, RULES, type DemoSpot, type DemoChallenge } from "./demo";

export function SpotLogo({ spot, size = 40, ring = false }: { spot: DemoSpot; size?: number; ring?: boolean }) {
  return (
    <span
      title={spot.name}
      style={{ width: size, height: size, background: spot.color, fontSize: Math.round(size / 2.9) }}
      className={`slab inline-flex shrink-0 items-center justify-center rounded-full font-extrabold tracking-tight text-white ${ring ? "ring-2 ring-white" : ""}`}
    >
      {spot.short}
    </span>
  );
}

// A stamp card that looks like the real wallet card, filled with stamps from different spots.
export function DemoCard({
  challenge, stamps, className = "", children, compact = false,
}: { challenge: DemoChallenge; stamps: DemoSpot[]; className?: string; children?: ReactNode; compact?: boolean }) {
  const spots = new Set(stamps.map((s) => s.slug)).size;
  const done = stamps.length >= RULES.required && spots >= RULES.minSpots;
  return (
    <div className={`relative overflow-hidden rounded-3xl p-5 text-white shadow-[0_18px_40px_rgba(0,0,0,0.28)] ${challenge.color} ${className}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="slab flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-xs font-bold text-ink">{challenge.short}</span>
          <span className="min-w-0">
            <span className="block truncate text-xs uppercase tracking-widest text-white/70">{challenge.brand}</span>
            <span className="slab block truncate font-bold">{challenge.title}</span>
          </span>
        </div>
        {done ? (
          <span className="shrink-0 rounded-full bg-[#f3c74f] px-3 py-1 text-xs font-extrabold tracking-wide text-[#5a3a00] uppercase">✓ Geschafft</span>
        ) : (
          <span className="slab shrink-0 text-2xl font-extrabold">
            {Math.min(stamps.length, RULES.required)}<span className="text-base text-white/60">/{RULES.required}</span>
          </span>
        )}
      </div>
      <div className="mt-5 grid grid-cols-6 gap-2">
        {Array.from({ length: RULES.required }).map((_, k) => {
          const s = stamps[k];
          return s ? (
            <span key={k} className="flex aspect-square animate-[stamp-in_.35s_ease-out] items-center justify-center rounded-full bg-white p-[3px]">
              <span style={{ background: s.color }} className="slab flex h-full w-full items-center justify-center rounded-full text-[11px] font-extrabold text-white">{s.short}</span>
            </span>
          ) : (
            <span key={k} className="flex aspect-square items-center justify-center rounded-full border-2 border-dashed border-white/50 text-sm font-bold text-white/60">{k + 1}</span>
          );
        })}
      </div>
      {!compact &&
        (done ? (
          <div className="mt-4 flex items-stretch overflow-hidden rounded-2xl bg-white text-ink">
            <span className="min-w-0 flex-1 px-4 py-3">
              <span className="block text-[10px] font-bold tracking-[0.15em] text-burgundy uppercase">Dein Gutschein</span>
              <span className="text-sm font-bold">{challenge.reward}</span>
            </span>
            <span className="flex items-center border-l-2 border-dashed border-[#e5c9cf] px-4 text-sm font-extrabold text-burgundy">Öffnen →</span>
          </div>
        ) : (
          <>
            <p className="mt-3 flex items-center gap-2 text-sm font-bold"><GiftIcon size={16} /> {challenge.reward}</p>
            <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
              <span className={`rounded-full px-2 py-0.5 ${spots >= RULES.minSpots ? "bg-white/90 text-ink" : "bg-white/15"}`}>
                {spots >= RULES.minSpots ? "✓ " : ""}{Math.min(spots, RULES.minSpots)}/{RULES.minSpots} verschiedene Spots
              </span>
            </div>
          </>
        ))}
      {children}
    </div>
  );
}

// Interactive: tap a spot, a stamp with its logo lands on the card. Same rules as the app
// (6 stamps, at least 3 different spots), so a stamp that can no longer help is not counted.
export function StampDemo({ challenge = CHALLENGES[0], spots = SPOTS.slice(0, 6) }: { challenge?: DemoChallenge; spots?: DemoSpot[] }) {
  const [stamps, setStamps] = useState<DemoSpot[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const distinct = new Set(stamps.map((s) => s.slug));
  const done = stamps.length >= RULES.required && distinct.size >= RULES.minSpots;

  function add(s: DemoSpot) {
    if (done) return;
    const nextDistinct = new Set([...distinct, s.slug]).size;
    const left = RULES.required - stamps.length - 1;
    if (RULES.minSpots - nextDistinct > left) {
      setMsg(`Zählt nicht: Du brauchst noch ${RULES.minSpots - distinct.size} andere Spots. Genau das ist die Idee 😉`);
      return;
    }
    setMsg(`+1 Stempel bei ${s.name}`);
    setStamps([...stamps, s]);
  }

  return (
    <div className="mx-auto w-full max-w-[360px]">
      <DemoCard challenge={challenge} stamps={stamps} />
      <div className="mt-4 rounded-2xl bg-white/80 p-3 shadow-sm ring-1 ring-neutral-200">
        <p className="mb-2 text-center text-xs font-bold uppercase tracking-widest text-neutral-500">
          {done ? "Geschafft! Gutschein freigeschaltet" : "Tippe einen Spot an = Stempel holen"}
        </p>
        <div className="grid grid-cols-3 gap-2">
          {spots.map((s) => (
            <button
              key={s.slug}
              onClick={() => add(s)}
              disabled={done}
              className="flex flex-col items-center gap-1 rounded-xl px-1 py-2 text-center transition hover:bg-sky-light active:scale-95 disabled:opacity-40"
            >
              <SpotLogo spot={s} size={36} />
              <span className="line-clamp-1 text-[11px] font-semibold leading-tight">{s.name}</span>
            </button>
          ))}
        </div>
        <p className="mt-2 min-h-5 text-center text-xs text-neutral-600" aria-live="polite">
          {msg}
          {(stamps.length > 0 || msg) && (
            <button onClick={() => { setStamps([]); setMsg(null); }} className="ml-2 font-semibold text-burgundy underline">Nochmal</button>
          )}
        </p>
      </div>
    </div>
  );
}

// Static wallet stack: tap a card to bring it to the front.
export function DemoWallet() {
  const sets: DemoSpot[][] = [
    [SPOTS[0], SPOTS[1], SPOTS[2], SPOTS[0]],
    [SPOTS[3], SPOTS[4]],
    [SPOTS[6], SPOTS[1], SPOTS[5], SPOTS[2], SPOTS[7], SPOTS[3]],
  ];
  const [order, setOrder] = useState([0, 1, 2]);
  return (
    <div className="mx-auto w-full max-w-[360px]">
      {order.map((i, pos) => {
        const last = pos === order.length - 1;
        return (
          <div
            key={i}
            onClick={() => !last && setOrder([...order.filter((x) => x !== i), i])}
            style={{ marginBottom: last ? 0 : -176, zIndex: pos + 1 }}
            className={`relative ${last ? "" : "cursor-pointer"}`}
          >
            <DemoCard challenge={CHALLENGES[i]} stamps={sets[i]} className={last ? "" : "shadow-[0_-4px_16px_rgba(0,0,0,0.18)]"} />
          </div>
        );
      })}
      <p className="mt-3 text-center text-xs text-neutral-500">Tippe auf eine Karte, um sie nach vorne zu holen.</p>
    </div>
  );
}

export function SpotCard({ spot, big = false }: { spot: DemoSpot; big?: boolean }) {
  return (
    <div className={`overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm ${big ? "w-64 shrink-0 snap-start" : ""}`}>
      <div style={{ background: `linear-gradient(135deg, ${spot.color}, ${spot.color}cc)` }} className={`relative flex items-center justify-center ${big ? "h-32" : "h-20"}`}>
        <span className={big ? "text-5xl" : "text-3xl"} aria-hidden>{spot.icon}</span>
        <span className="absolute bottom-2 left-3 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-semibold text-ink">{spot.district}</span>
      </div>
      <div className="flex items-start gap-3 p-3">
        <SpotLogo spot={spot} size={36} />
        <div className="min-w-0">
          <p className="truncate font-bold leading-tight">{spot.name}</p>
          <p className="text-xs font-medium text-burgundy">{spot.disc}</p>
          {big && <p className="mt-1 text-xs text-neutral-600">{spot.offer}</p>}
        </div>
      </div>
    </div>
  );
}

export function Phone({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <div className="mx-auto w-[260px] shrink-0">
      <div className="rounded-[2.2rem] bg-ink p-2.5 shadow-xl">
        <div className="relative h-[440px] overflow-hidden rounded-[1.8rem] bg-white">
          <div className="absolute top-2 left-1/2 z-10 h-4 w-20 -translate-x-1/2 rounded-full bg-ink" />
          <div className="h-full overflow-hidden px-3 pt-9 pb-3">{children}</div>
        </div>
      </div>
      {label && <p className="mt-2 text-center text-xs font-semibold text-neutral-500">{label}</p>}
    </div>
  );
}

// Big brand card: the brand is the star, its challenge and reward right below.
export function BrandCard({ c }: { c: DemoChallenge }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm">
      <div style={{ background: `linear-gradient(135deg, ${c.hex}, ${c.hex}bb)` }} className="relative h-24">
        <span className="slab absolute -bottom-8 left-5 flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-white bg-white text-2xl font-extrabold text-ink shadow-md">{c.short}</span>
        <span className="absolute top-3 right-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-ink">{c.target}</span>
      </div>
      <div className="px-5 pt-10 pb-5">
        <p className="slab text-2xl font-extrabold">{c.brand}</p>
        <p className="text-sm text-neutral-600">{c.about}</p>
        <div className="mt-4 rounded-2xl bg-[#fbeef0] p-4">
          <p className="text-[11px] font-bold tracking-[0.15em] text-burgundy uppercase">{c.title}</p>
          <p className="mt-1 flex items-center gap-2 text-lg font-extrabold"><GiftIcon size={20} className="text-burgundy" /> {c.reward}</p>
          <p className="mt-1 text-xs text-neutral-600">{c.rule}</p>
        </div>
        <span className="btn btn-join mt-4 w-full">Mitmachen →</span>
      </div>
    </div>
  );
}
