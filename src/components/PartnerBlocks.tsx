// Building blocks shared by the two partner pages (/partner/studios and /partner/brands).
import Link from "next/link";
import type { ReactNode } from "react";
import { Arrow } from "./Arrow";
import { BrandMark } from "./BrandMark";
import { StampMark } from "./StampMark";
import type { Brand, Studio } from "@/lib/types";

export function Check({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 20 20" width="20" height="20" className={`shrink-0 ${className}`}>
      <circle cx="10" cy="10" r="10" fill="currentColor" opacity="0.14" />
      <path d="M6 10.2 8.7 13 14 7.3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function SectionTitle({ kicker, title, children }: { kicker?: string; title: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-5">
      {kicker && <p className="kicker mb-2">{kicker}</p>}
      <h2 className="text-2xl leading-tight font-extrabold sm:text-3xl">{title}</h2>
      {children && <p className="mt-2 max-w-xl text-neutral-600">{children}</p>}
    </div>
  );
}

export function Problems({ label, items, dark = false }: { label: string; items: { t: string; d: string }[]; dark?: boolean }) {
  return (
    <div className="mt-8">
      <p className={`mb-3 text-xs font-bold tracking-[0.18em] uppercase ${dark ? "text-white/70" : "text-white/80"}`}>{label}</p>
      <div className="grid gap-3 sm:grid-cols-3">
        {items.map((p) => (
          <div key={p.t} className="rounded-2xl p-4"
            style={dark ? { background: "rgb(255 255 255 / 0.07)", border: "1px solid rgb(255 255 255 / 0.15)", color: "#fff" } : { background: "#fff", color: "var(--color-ink)" }}>
            <div className="font-extrabold leading-snug">{p.t}</div>
            <div className="mt-1 text-sm" style={{ color: dark ? "rgb(255 255 255 / 0.75)" : "#525252" }}>{p.d}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CtaButtons({ href, cta, how }: { href: string; cta: string; how?: string }) {
  return (
    <div className="mt-7 flex flex-col gap-3 sm:flex-row">
      <Link href={href} className="btn w-full gap-2 sm:w-auto">{cta} <Arrow /></Link>
      {how && <a href="#how" className="btn-outline w-full !border-white/40 !text-white hover:!bg-white/10 sm:w-auto">{how}</a>}
    </div>
  );
}

export function LogoRow({ brands, studios, brandsLabel, spotsLabel }: { brands: Brand[]; studios: (Studio & { has_logo: boolean; has_photo: boolean })[]; brandsLabel: string; spotsLabel: string }) {
  if (!brands.length && !studios.length) return null;
  return (
    <section className="grid gap-6 sm:grid-cols-2">
      {brands.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-bold tracking-widest text-neutral-500 uppercase">{brandsLabel}</p>
          <div className="flex flex-wrap gap-2">
            {brands.map((b) => (
              <Link key={b.id} href={`/brands/${b.slug}`} className="flex items-center gap-2 rounded-2xl border border-neutral-200 bg-white py-1.5 pr-4 pl-1.5">
                <BrandMark name={b.name} logo={b.logo} size={36} />
                <span className="text-sm font-bold">{b.name}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
      {studios.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-bold tracking-widest text-neutral-500 uppercase">{spotsLabel}</p>
          <div className="flex flex-wrap -space-x-2">
            {studios.map((s) => (
              <Link key={s.id} href={`/spots/${s.slug}`} aria-label={s.name} className="w-11 transition hover:z-10 hover:-translate-y-0.5">
                <StampMark stamp={{ studio_name: s.name, studio_slug: s.slug, studio_has_logo: s.has_logo, studio_has_photo: s.has_photo }} className="bg-burgundy text-white ring-2 ring-white" />
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export function Steps({ items, images }: { items: { t: string; d: string }[]; images?: string[] }) {
  return (
    <ol className="grid gap-3 sm:grid-cols-3">
      {items.map((s, i) => (
        <li key={s.t} className={images?.[i] ? "card overflow-hidden !p-0" : "card"}>
          {images?.[i] && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={images[i]} alt="" className="aspect-[39/38] w-full object-cover" loading="lazy" />
          )}
          <div className={images?.[i] ? "p-5" : ""}>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-burgundy font-extrabold text-white">{i + 1}</span>
          <h3 className="mt-3 font-extrabold">{s.t}</h3>
          <p className="mt-1 text-sm text-neutral-600">{s.d}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function Benefits({ items }: { items: { t: string; d: string }[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {items.map((b) => (
        <li key={b.t} className="flex gap-3 rounded-2xl bg-sky-light p-4">
          <Check className="mt-0.5 text-burgundy" />
          <span>
            <span className="block font-extrabold">{b.t}</span>
            <span className="block text-sm text-neutral-600">{b.d}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

export function Deal({ giveLabel, give, costLabel, fee, costNote }: { giveLabel: string; give: string[]; costLabel: string; fee: string; costNote: string }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="card">
        <p className="kicker mb-3">{giveLabel}</p>
        <ul className="space-y-2">
          {give.map((g) => (
            <li key={g} className="flex gap-2.5 text-sm"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-burgundy" />{g}</li>
          ))}
        </ul>
      </div>
      <div className="rounded-2xl bg-burgundy p-5 text-white">
        <p className="text-xs font-bold tracking-[0.18em] text-white/80 uppercase">{costLabel}</p>
        <p className="mt-2 flex items-center gap-2 text-5xl font-extrabold">€0 <span className="rounded-full px-2.5 py-1 text-sm font-extrabold" style={{ background: "var(--cta)" }}>{fee}</span></p>
        <p className="mt-3 text-sm text-white/90">{costNote}</p>
      </div>
    </div>
  );
}

export function Timeline({ items }: { items: { t: string; d: string }[] }) {
  return (
    <ol className="flex flex-col gap-4 rounded-2xl bg-ink p-5 text-white sm:flex-row sm:items-center sm:justify-between">
      {items.map((m, i) => (
        <li key={m.t} className="flex items-center gap-3">
          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-extrabold ${i === items.length - 1 ? "text-white" : "bg-white/15"}`} style={i === items.length - 1 ? { background: "var(--cta)" } : undefined}>{i + 1}</span>
          <span>
            <span className="block text-lg font-extrabold leading-tight">{m.t}</span>
            <span className="block text-sm text-white/70">{m.d}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

export function FinalCta({ title, note, href, cta }: { title: string; note: string; href: string; cta: string }) {
  return (
    <section className="-mx-4 bg-burgundy px-4 py-10 text-center text-white sm:mx-0 sm:rounded-3xl">
      <h2 className="mx-auto max-w-lg text-2xl leading-tight font-extrabold sm:text-3xl">{title}</h2>
      <p className="mt-2 text-white/85">{note}</p>
      <Link href={href} className="btn mt-6 w-full gap-2 sm:w-auto">{cta} <Arrow /></Link>
    </section>
  );
}

export function CompareTable({ a, b, rows }: { a: string; b: string; rows: { a: string; b: string }[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-200">
      <div className="grid grid-cols-2 text-xs font-bold tracking-wider uppercase">
        <p className="bg-neutral-100 p-3 text-neutral-500">{a}</p>
        <p className="bg-burgundy p-3 text-white">{b}</p>
      </div>
      {rows.map((r) => (
        <div key={r.a} className="grid grid-cols-2 border-t border-neutral-200 text-sm">
          <p className="flex gap-2 p-3 text-neutral-500"><Cross />{r.a}</p>
          <p className="flex gap-2 bg-sky-light p-3 font-semibold"><Check className="text-burgundy" />{r.b}</p>
        </div>
      ))}
    </div>
  );
}

function Cross() {
  return (
    <svg aria-hidden viewBox="0 0 20 20" width="20" height="20" className="shrink-0 text-neutral-400">
      <circle cx="10" cy="10" r="10" fill="currentColor" opacity="0.18" />
      <path d="M7 7l6 6M13 7l-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function Faq({ title, items }: { title: string; items: { q: string; a: string }[] }) {
  return (
    <section>
      <SectionTitle title={title} />
      <div className="divide-y divide-neutral-200 overflow-hidden rounded-3xl border border-neutral-200 bg-white">
        {items.map((f) => (
          <details key={f.q} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-bold [&::-webkit-details-marker]:hidden">
              <span>{f.q}</span>
              <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-sky-light text-lg leading-none text-burgundy transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="px-5 pb-5 text-neutral-600">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
