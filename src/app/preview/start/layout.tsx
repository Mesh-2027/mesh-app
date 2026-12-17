import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { robots: { index: false, follow: false } };

// Drafts for the new start page. Fictional demo data, not linked from the app.
export default function PreviewLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="-mx-4 -mt-6 flex items-center justify-between gap-2 bg-[#fff6d6] px-4 py-2 text-xs">
        <span className="font-semibold">Entwurf Startseite · Demo-Daten</span>
        <span className="flex gap-1">
          {["a", "b", "c", "d"].map((v) => (
            <Link key={v} href={`/preview/start/${v}`} className="rounded-md border border-neutral-300 bg-white px-2 py-0.5 font-bold uppercase">{v}</Link>
          ))}
        </span>
      </div>
      {children}
    </>
  );
}
