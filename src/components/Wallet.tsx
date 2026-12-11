"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useState } from "react";
import { Scanner, type ScannerLabels } from "./Scanner";

export type WalletCard = {
  slug: string;
  title: string;
  brand: string;
  logo: string | null;
  stamps: number;
  required: number;
  reqs: { label: string; ok: boolean }[];
  complete: boolean;
};

const COLORS = ["bg-burgundy", "bg-ink", "bg-[#2f5d8a]", "bg-[#6b2a5c]", "bg-[#1f6f5c]"];
const CARD_H = 220;
const PEEK = 68;

// Apple-Wallet-style stack: every card peeks out; tapping one brings it fully into view.
export function Wallet({ cards, labels, scanner }: {
  cards: WalletCard[];
  labels: { details: string; voucher: string; hint: string; scan: string };
  scanner: ScannerLabels;
}) {
  const [active, setActive] = useState(cards.length - 1);
  const [scanFor, setScanFor] = useState<string | null>(null);
  const current = cards[active];
  return (
    <div>
      {scanFor && <Scanner challengeSlug={scanFor} labels={scanner} onClose={() => setScanFor(null)} />}
      <div className="pb-2">
        {cards.map((c, i) => {
          const isActive = i === active;
          const last = i === cards.length - 1;
          return (
            <div
              key={c.slug}
              onClick={() => setActive(i)}
              style={{ height: CARD_H, marginBottom: isActive || last ? 14 : PEEK - CARD_H, zIndex: i + 1 }}
              className={`relative cursor-pointer overflow-hidden rounded-3xl p-5 text-white shadow-[0_-4px_16px_rgba(0,0,0,0.18)] transition-[margin] duration-300 ${COLORS[i % COLORS.length]}`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 min-w-9 items-center justify-center rounded-lg bg-white px-1.5">
                    {c.logo ? <img src={c.logo} alt={c.brand} className="h-6 w-auto max-w-[80px] object-contain" /> : <span className="slab text-xs font-bold text-ink">{c.brand.slice(0, 2).toUpperCase()}</span>}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-xs uppercase tracking-widest text-white/70">{c.brand}</span>
                    <span className="slab block truncate font-bold">{c.title}</span>
                  </span>
                </div>
                <span className="slab shrink-0 text-2xl font-extrabold">
                  {Math.min(c.stamps, c.required)}<span className="text-base text-white/60">/{c.required}</span>
                </span>
              </div>
              <div className="mt-5 grid grid-cols-6 gap-2">
                {Array.from({ length: c.required }).map((_, k) => (
                  <span
                    key={k}
                    className={`flex aspect-square items-center justify-center rounded-full text-sm font-bold ${
                      k < c.stamps ? "bg-white text-ink" : "border-2 border-dashed border-white/50 text-white/60"
                    }`}
                  >
                    {k < c.stamps ? "✓" : k + 1}
                  </span>
                ))}
              </div>
              <div className="mt-4 flex items-end justify-between gap-2">
                <span className="flex flex-wrap gap-1.5 text-[11px]">
                  {c.reqs.map((r) => (
                    <span key={r.label} className={`rounded-full px-2 py-0.5 ${r.ok ? "bg-white/90 text-ink" : "bg-white/15"}`}>
                      {r.ok ? "✓ " : ""}{r.label}
                    </span>
                  ))}
                </span>
                <Link
                  href={c.complete ? `/voucher/${c.slug}` : `/challenges/${c.slug}`}
                  onClick={(e) => e.stopPropagation()}
                  className="shrink-0 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-ink"
                >
                  {c.complete ? labels.voucher : labels.details}
                </Link>
              </div>
            </div>
          );
        })}
      </div>
      {current && !current.complete && (
        <button onClick={() => setScanFor(current.slug)} className="btn mt-1 w-full py-4 text-lg">
          📷 {labels.scan}
        </button>
      )}
      {cards.length > 1 && <p className="mt-3 text-center text-xs text-neutral-500">{labels.hint}</p>}
    </div>
  );
}
