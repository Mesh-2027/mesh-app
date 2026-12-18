"use client";
import { useState } from "react";

// Shows the voucher as marketing spend: voucher % = 1 / target ROAS (ROAS 4 -> 25 %).
export function RoasCalculator({ labels }: { labels: { roas: string; aov: string; voucher: string; spend: string; example: string } }) {
  const [roas, setRoas] = useState(4);
  const [aov, setAov] = useState(60);
  const pct = Math.round(100 / roas);
  const spend = aov / roas;
  const fmt = (n: number) => n.toLocaleString("de-DE", { maximumFractionDigits: 1 });
  const euro = (n: number) => n.toLocaleString("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 2 });
  return (
    <div className="card">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="flex items-baseline justify-between text-sm font-bold">{labels.roas}<span className="text-2xl font-extrabold text-burgundy">{fmt(roas)}</span></span>
          <input type="range" min={2} max={10} step={0.5} value={roas} onChange={(e) => setRoas(Number(e.target.value))} className="mt-3 w-full accent-[var(--color-burgundy)]" aria-label={labels.roas} />
        </label>
        <label className="block">
          <span className="flex items-baseline justify-between text-sm font-bold">{labels.aov}<span className="text-2xl font-extrabold text-burgundy">{euro(aov)}</span></span>
          <input type="range" min={20} max={200} step={5} value={aov} onChange={(e) => setAov(Number(e.target.value))} className="mt-3 w-full accent-[var(--color-burgundy)]" aria-label={labels.aov} />
        </label>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-2xl p-4 text-white" style={{ background: "var(--cta)" }}>
          <p className="text-xs font-bold tracking-wider uppercase opacity-90">{labels.voucher}</p>
          <p className="mt-1 text-4xl font-extrabold">{pct} %</p>
        </div>
        <div className="rounded-2xl bg-sky-light p-4">
          <p className="text-xs font-bold tracking-wider text-neutral-600 uppercase">{labels.spend}</p>
          <p className="mt-1 text-4xl font-extrabold text-ink">{euro(spend)}</p>
        </div>
      </div>
      <p className="mt-4 text-sm text-neutral-600">{labels.example.replaceAll("{roas}", fmt(roas)).replace("{pct}", String(pct))}</p>
    </div>
  );
}
