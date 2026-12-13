"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";

// Brand gallery: a grid of thumbnails; tapping one shows it large over the page (✕, tap outside or Esc to close,
// arrows or swipe to browse).
export function GalleryGrid({ urls, closeLabel }: { urls: string[]; closeLabel: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const startX = useRef<number | null>(null);
  const n = urls.length;
  const go = (d: number) => setOpen((i) => (i == null ? i : (i + d + n) % n));

  useEffect(() => {
    if (open == null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <>
      <div className="grid grid-cols-3 gap-1.5">
        {urls.map((u, i) => (
          <button key={u} type="button" onClick={() => setOpen(i)} className="block aspect-square overflow-hidden rounded-lg bg-neutral-100">
            <img src={u} alt="" loading="lazy" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
      {open != null && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95"
          onClick={() => setOpen(null)}
          onTouchStart={(e) => (startX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (startX.current == null) return;
            const dx = e.changedTouches[0].clientX - startX.current;
            startX.current = null;
            if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
          }}
        >
          <img src={urls[open]} alt="" className="max-h-[90vh] max-w-[94vw] rounded-lg object-contain" onClick={(e) => e.stopPropagation()} />
          <button
            type="button"
            aria-label={closeLabel}
            onClick={() => setOpen(null)}
            className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-2xl leading-none text-white hover:bg-white/25"
          >
            ✕
          </button>
          {n > 1 && (
            <>
              <button type="button" aria-label="←" onClick={(e) => { e.stopPropagation(); go(-1); }} className="absolute left-2 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-2xl text-white hover:bg-white/25 sm:flex">‹</button>
              <button type="button" aria-label="→" onClick={(e) => { e.stopPropagation(); go(1); }} className="absolute right-2 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-2xl text-white hover:bg-white/25 sm:flex">›</button>
              <p className="absolute bottom-4 left-0 right-0 text-center text-sm text-white/70">{open + 1} / {n}</p>
            </>
          )}
        </div>
      )}
    </>
  );
}
