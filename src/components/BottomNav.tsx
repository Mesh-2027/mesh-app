"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

// App-style bottom bar: "Circuit" (stamp cards / start) and "Spots" (map of all partner studios).
export function BottomNav({ loggedIn, labels }: { loggedIn: boolean; labels: { home: string; circuit: string; spots: string } }) {
  const path = usePathname();
  if (path.startsWith("/admin")) return null;
  const items = [
    { href: loggedIn ? "/me" : "/", label: loggedIn ? labels.circuit : labels.home, icon: "card", active: path === "/" || path.startsWith("/me") || path.startsWith("/challenges") || path.startsWith("/voucher") },
    { href: "/spots", label: labels.spots, icon: "pin", active: path.startsWith("/spots") },
  ];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-neutral-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <div className="mx-auto grid max-w-3xl grid-cols-2">
        {items.map((it) => (
          <Link key={it.href} href={it.href} className={`flex flex-col items-center gap-0.5 py-2.5 text-xs font-semibold ${it.active ? "text-burgundy" : "text-neutral-500"}`}>
            {it.icon === "card" ? (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M3 10h18" /></svg>
            ) : (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
            )}
            {it.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
