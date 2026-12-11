/* eslint-disable @next/next/no-img-element */
export function BrandMark({ name, logo, size = 48 }: { name: string; logo?: string | null; size?: number }) {
  if (logo) return <img src={logo} alt={name} style={{ height: size }} className="w-auto max-w-[160px] object-contain" />;
  return (
    <span
      style={{ height: size, fontSize: Math.max(9, Math.round(size / 3.6)) }}
      className="slab inline-flex items-center whitespace-nowrap rounded-lg bg-sky-light px-2.5 font-bold text-ink uppercase tracking-wide"
    >
      {name}
    </span>
  );
}
