"use client";
/* eslint-disable @next/next/no-img-element */
import { Arrow } from "@/components/Arrow";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { StampMark, type StampInfo } from "./StampMark";

export type CheckinCard = {
  id: string;
  slug: string;
  title: string;
  brand: string;
  logo: string | null;
  color: string;
  stamps: number;
  required: number;
  marks: StampInfo[];
  counts: boolean;
  reason: string;
};

type Labels = { swipe: string; lands: string; notCounting: string; rules: string; submit: string };

// Check-in: the visitor swipes through their stamp cards (like Apple Pay) and the stamp goes on the card in front.
// Cards this visit can't count toward are greyed out, with the reason, and can't be picked.
// readOnly: no card can take the stamp, so just show them (no button).
export function CheckinCards({ cards, labels, children, readOnly }: { cards: CheckinCard[]; labels: Labels; children?: ReactNode; readOnly?: boolean }) {
  const [active, setActive] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const card = cards[active];

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const onScroll = () => {
      const mid = el.scrollLeft + el.clientWidth / 2;
      let best = 0;
      let dist = Infinity;
      refs.current.forEach((c, i) => {
        if (!c) return;
        const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
        if (d < dist) [best, dist] = [i, d];
      });
      setActive(best);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const go = (i: number) => refs.current[i]?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });

  return (
    <>
      <div>
        <p className="mb-3 font-bold">{labels.swipe}</p>
        <div ref={scroller} className={`-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-[7.5%] pb-2 [scrollbar-width:none] sm:mx-0 ${cards.length === 1 ? "justify-center" : ""}`}>
          {cards.map((c, i) => (
            <div
              key={c.id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              onClick={() => go(i)}
              className={`w-[85%] max-w-[340px] shrink-0 snap-center rounded-3xl p-5 text-white transition ${c.color} ${
                c.counts ? "" : "opacity-55 grayscale"
              } ${i === active ? "shadow-[0_12px_28px_rgba(0,0,0,0.28)]" : "scale-[0.96]"}`}
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white">
                  {c.logo ? <img src={c.logo} alt={c.brand} className="h-full w-full object-cover" /> : <span className="slab text-xs font-bold text-ink">{c.brand.slice(0, 2).toUpperCase()}</span>}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs uppercase tracking-widest text-white/70">{c.brand}</span>
                  <span className="slab block truncate font-bold">{c.title}</span>
                </span>
                <span className="slab shrink-0 text-2xl font-extrabold">
                  {Math.min(c.stamps, c.required)}
                  <span className="text-base text-white/60">/{c.required}</span>
                </span>
              </div>
              <div className="mt-5 grid grid-cols-6 gap-2">
                {Array.from({ length: c.required }).map((_, k) =>
                  k < c.stamps ? (
                    c.marks[k] ? (
                      <StampMark key={k} stamp={c.marks[k]} className="bg-white text-ink" />
                    ) : (
                      <span key={k} className="flex aspect-square items-center justify-center rounded-full bg-white text-sm font-bold text-ink">✓</span>
                    )
                  ) : k === c.stamps && c.counts ? (
                    <span key={k} className="flex aspect-square items-center justify-center rounded-full border-2 border-white bg-white/20 text-lg font-bold">+</span>
                  ) : (
                    <span key={k} className="flex aspect-square items-center justify-center rounded-full border-2 border-dashed border-white/50 text-sm font-bold text-white/60">
                      {k + 1}
                    </span>
                  ),
                )}
              </div>
            </div>
          ))}
        </div>
        {cards.length > 1 && (
          <div className="mt-2 flex justify-center gap-1.5">
            {cards.map((c, i) => (
              <button
                key={c.id}
                type="button"
                aria-label={c.title}
                onClick={() => go(i)}
                className={`h-2 rounded-full transition-all ${i === active ? "w-5 bg-burgundy" : "w-2 bg-neutral-300"}`}
              />
            ))}
          </div>
        )}
        {card?.counts ? (
          <p className="mt-3 text-center text-sm text-neutral-600">{labels.lands.replace("{n}", String(card.stamps + 1)).replace("{total}", String(card.required))}</p>
        ) : card ? (
          <div className="mt-3 rounded-xl bg-amber-50 p-3 text-sm leading-snug text-amber-900">
            <p className="font-semibold">{labels.notCounting}</p>
            <p className="mt-0.5">{card.reason}</p>
            <Link href={`/challenges/${card.slug}`} className="mt-1.5 inline-block font-semibold text-burgundy underline">{labels.rules} <Arrow /></Link>
          </div>
        ) : null}
        {!readOnly && <input type="hidden" name="challenge_id" value={card?.counts ? card.id : ""} />}
      </div>
      {children}
      {!readOnly && <button disabled={!card?.counts} className="btn w-full py-4 text-lg disabled:opacity-40">{labels.submit}</button>}
    </>
  );
}
