/* eslint-disable @next/next/no-img-element */
export function BrandMark({ name, logo, size = 48 }: { name: string; logo?: string | null; size?: number }) {
  // Same look as on the stamp cards: a rounded square, completely filled by the logo.
  if (logo)
    return (
      <span style={{ width: size, height: size }} className="inline-block shrink-0 overflow-hidden rounded-lg border border-neutral-200 bg-white">
        <img src={logo} alt={name} className="h-full w-full object-cover" />
      </span>
    );
  return (
    <span
      style={{ height: size, fontSize: Math.max(9, Math.round(size / 3.6)) }}
      className="slab inline-flex items-center whitespace-nowrap rounded-lg bg-sky-light px-2.5 font-bold text-ink uppercase tracking-wide"
    >
      {name}
    </span>
  );
}
