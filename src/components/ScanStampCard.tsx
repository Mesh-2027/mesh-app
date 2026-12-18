"use client";
import { useState, type ReactNode } from "react";
import { Scanner, type ScannerLabels } from "./Scanner";
import { ScanIcon } from "./Wallet";

// Stamp card on the challenge page: tapping the card (or the button) opens the in-app scanner,
// and the stamp counts toward this challenge, just like a focused card in "Meine Challenges".
export function ScanStampCard({ challengeSlug, scanLabel, scanner, children }: {
  challengeSlug: string; scanLabel: string; scanner: ScannerLabels; children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {open && <Scanner challengeSlug={challengeSlug} labels={scanner} onClose={() => setOpen(false)} />}
      <div role="button" tabIndex={0} onClick={() => setOpen(true)} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setOpen(true)}
        className="cursor-pointer rounded-2xl transition hover:opacity-90" aria-label={scanLabel}>
        {children}
      </div>
      <button onClick={() => setOpen(true)} className="btn mt-4 w-full gap-2.5">
        <ScanIcon /> {scanLabel}
      </button>
    </>
  );
}
