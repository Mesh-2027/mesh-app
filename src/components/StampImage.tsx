"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";

// Square-ish images fill the whole circle. Wide or tall ones (e.g. a wordmark)
// would be cut off, so those are shown whole, centred on white.
export function StampImage({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLImageElement>(null);
  const [contain, setContain] = useState(false);
  const check = () => {
    const el = ref.current;
    if (!el || !el.naturalWidth || !el.naturalHeight) return;
    const r = el.naturalWidth / el.naturalHeight;
    setContain(r > 1.35 || r < 1 / 1.35);
  };
  // The image may finish loading before React hydrates, so also check on mount.
  useEffect(() => {
    if (ref.current?.complete) check();
  }, [src]);
  return (
    <img
      ref={ref}
      src={src}
      alt={alt}
      onLoad={check}
      className={`absolute inset-0 h-full w-full rounded-full bg-white ${contain ? "object-contain p-[8%]" : "object-cover"}`}
    />
  );
}
