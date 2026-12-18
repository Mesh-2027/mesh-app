"use client";
/* eslint-disable @next/next/no-img-element */
import { Arrow } from "@/components/Arrow";
import Link from "next/link";
import { GiftIcon } from "@/components/GiftIcon";
import { useState, type ReactNode } from "react";
import { Scanner, type ScannerLabels } from "./Scanner";
import { StampMark, type StampInfo } from "./StampMark";
import { CARD_COLORS } from "@/lib/cardColors";

export type WalletCard = {
  slug: string;
  title: string;
  brand: string;
  logo: string | null;
  reward: string;
  stamps: number;
  marks?: StampInfo[];
  required: number;
  reqs: { label: string; ok: boolean }[];
  complete: boolean;
};

const COLORS = CARD_COLORS;
const CARD_H = 248; // with max width 360px this is about the 1.6 : 1 shape of a credit card
const PEEK = 68; // visible part of each card in the stack

type Labels = {
  details: string; voucher: string; hint: string; scan: string; done: string;
  cardDone: string; yourVoucher: string; openVoucher: string;
};

// Apple-Wallet-style stack. Tap a card: it moves into focus, the others drop into a small pile below,
// and only then the "Stempel holen" button appears (the stamp counts toward the focused card).
export function Wallet({ cards, labels, scanner }: { cards: WalletCard[]; labels: Labels; scanner: ScannerLabels }) {
  const [focus, setFocus] = useState<number | null>(null);
  const [scanFor, setScanFor] = useState<string | null>(null);
  const focused = focus !== null ? cards[focus] : null;

  return (
    // Credit-card proportions on every screen: the card never grows wider than a real wallet card.
    <div className="mx-auto w-full max-w-[360px]">
      {scanFor && <Scanner challengeSlug={scanFor} labels={scanner} onClose={() => setScanFor(null)} />}

      {focused ? (
        <div className="animate-[wallet-in_.28s_ease-out]">
          <CardFace
            card={focused}
            color={COLORS[focus! % COLORS.length]}
            labels={labels}
            focused
            onClick={() => setFocus(null)}
            action={
              // Finished cards carry their voucher ticket on the card itself.
              !focused.complete ? (
                <button onClick={() => setScanFor(focused.slug)} className={ACTION}>
                  <ScanIcon /> {labels.scan}
                </button>
              ) : undefined
            }
          />
          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between px-1 text-sm">
              <Link href={`/challenges/${focused.slug}`} className="font-medium underline">{labels.details}</Link>
              <button onClick={() => setFocus(null)} className="font-semibold text-neutral-600">{labels.done}</button>
            </div>
          </div>
          {cards.length > 1 && (
            <div className="mt-8 flex flex-col items-center">
              {cards.map((c, i) =>
                i === focus ? null : (
                  <button
                    key={c.slug}
                    onClick={() => setFocus(i)}
                    aria-label={c.title}
                    className={`-mt-3 h-10 w-[92%] truncate rounded-t-2xl px-5 pt-2 text-left text-xs font-semibold text-white/85 shadow-[0_-3px_10px_rgba(0,0,0,0.15)] first:mt-0 ${COLORS[i % COLORS.length]}`}
                  >
                    {c.brand} · {c.title}
                  </button>
                ),
              )}
            </div>
          )}
        </div>
      ) : (
        <div>
          <div className="pb-2">
            {cards.map((c, i) => {
              const last = i === cards.length - 1;
              return (
                <div key={c.slug} style={{ marginBottom: last ? 14 : PEEK - CARD_H, zIndex: i + 1 }} className="relative">
                  <CardFace card={c} color={COLORS[i % COLORS.length]} labels={labels} onClick={() => setFocus(i)} />
                </div>
              );
            })}
          </div>
          <p className="text-center text-xs text-neutral-500">{labels.hint}</p>
        </div>
      )}
    </div>
  );
}

// The main action sits inside the focused card: white on the card colour, like Apple Pay.
const ACTION =
  "flex w-full items-center justify-center gap-2.5 rounded-2xl bg-white py-3.5 text-lg font-extrabold text-burgundy shadow-[0_4px_0_rgba(0,0,0,0.18)] transition active:translate-y-0.5 active:shadow-none";

export function ScanIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
      <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2" />
      <rect x="7" y="7" width="10" height="10" rx="1" />
    </svg>
  );
}

function CardFace({ card: c, color, labels, focused = false, onClick, action }: {
  card: WalletCard; color: string; labels: Labels; focused?: boolean; onClick: () => void; action?: ReactNode;
}) {
  return (
    <div
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onClick()}
      style={{ height: action ? CARD_H + 56 : CARD_H }}
      className={`ui-wallet-card relative cursor-pointer overflow-hidden rounded-3xl p-5 text-white transition-transform duration-300 ${color} ${
        focused ? "shadow-[0_18px_40px_rgba(0,0,0,0.35)]" : "shadow-[0_-4px_16px_rgba(0,0,0,0.18)]"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white">
            {c.logo ? <img src={c.logo} alt={c.brand} className="h-full w-full object-cover" /> : <span className="slab text-xs font-bold text-ink">{c.brand.slice(0, 2).toUpperCase()}</span>}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-xs uppercase tracking-widest text-white/70">{c.brand}</span>
            <span className="slab block truncate font-bold">{c.title}</span>
          </span>
        </div>
        {c.complete ? (
          <span className="shrink-0 whitespace-nowrap rounded-full bg-[#f3c74f] px-3 py-1 text-xs font-extrabold tracking-wide text-[#5a3a00] uppercase">
            ✓ {labels.cardDone}
          </span>
        ) : (
          <span className="slab shrink-0 text-2xl font-extrabold">
            {Math.min(c.stamps, c.required)}<span className="text-base text-white/60">/{c.required}</span>
          </span>
        )}
      </div>
      <div className="mt-5 grid grid-cols-6 gap-2">
        {Array.from({ length: c.required }).map((_, k) =>
          k < c.stamps && c.marks?.[k] ? (
            <StampMark key={k} stamp={c.marks[k]} className="bg-white text-ink" />
          ) : (
          <span
            key={k}
            className={`flex aspect-square items-center justify-center rounded-full text-sm font-bold ${
              k < c.stamps ? "bg-white text-ink" : "border-2 border-dashed border-white/50 text-white/60"
            }`}
          >
            {k < c.stamps ? "✓" : k + 1}
          </span>
          ),
        )}
      </div>
      {c.complete ? (
        // Voucher ticket: the reward itself is the way to the code.
        <Link
          href={`/voucher/${c.slug}`}
          onClick={(e) => e.stopPropagation()}
          className="mt-4 flex items-stretch overflow-hidden rounded-2xl bg-white text-ink shadow-[0_4px_0_rgba(0,0,0,0.18)] transition active:translate-y-0.5 active:shadow-none"
        >
          <span className="min-w-0 flex-1 px-4 py-3">
            <span className="block text-[10px] font-bold tracking-[0.15em] text-burgundy uppercase">{labels.yourVoucher}</span>
            <span className="line-clamp-2 text-sm font-bold">{c.reward || labels.voucher}</span>
          </span>
          <span className="flex items-center whitespace-nowrap border-l-2 border-dashed border-[#e5c9cf] px-4 text-sm font-extrabold text-burgundy">
            <span className="inline-flex items-center gap-1">{labels.openVoucher} <Arrow /></span>
          </span>
        </Link>
      ) : null}
      {!c.complete && c.reward && (
        <p className="mt-3 flex items-center gap-2 truncate text-sm font-bold">
          <GiftIcon size={16} className="shrink-0" />
          <span className="truncate">{c.reward}</span>
        </p>
      )}
      {!c.complete && (
      <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
        {c.reqs.map((r) => (
          <span key={r.label} className={`rounded-full px-2 py-0.5 ${r.ok ? "bg-white/90 text-ink" : "bg-white/15"}`}>
            {r.ok ? "✓ " : ""}{r.label}
          </span>
        ))}
      </div>
      )}
      {action && (
        <div className="absolute inset-x-5 bottom-5" onClick={(e) => e.stopPropagation()}>
          {action}
        </div>
      )}
    </div>
  );
}
