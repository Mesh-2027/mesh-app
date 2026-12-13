"use client";
import { shrinkImage } from "@/lib/shrinkImage";

// A file input that shrinks the chosen photo in the browser, so big phone photos still fit the upload limit.
export function ShrinkFileInput({ name, maxSide = 1800, className }: { name: string; maxSide?: number; className?: string }) {
  return (
    <input
      type="file"
      name={name}
      accept="image/png,image/jpeg,image/webp,image/heic"
      className={className}
      onChange={async (e) => {
        const input = e.currentTarget;
        const f = input.files?.[0];
        if (!f) return;
        const small = await shrinkImage(f, maxSide);
        if (small === f) return;
        const dt = new DataTransfer();
        dt.items.add(small);
        input.files = dt.files;
      }}
    />
  );
}
