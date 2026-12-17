"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

// One big round button at the bottom that switches between the two worlds of the app:
// on the Circuit (stamp cards, challenges) it leads to "Spots"; on Spots it leads back to "Challenges".
export function BottomNav({ loggedIn, labels }: { loggedIn: boolean; labels: { spots: string; challenges: string } }) {
  const path = usePathname();
  if (path.startsWith("/admin")) return null;
  const onSpots = path.startsWith("/spots");
  const href = onSpots ? (loggedIn ? "/me" : "/") : "/spots";
  const label = onSpots ? labels.challenges : labels.spots;
  return (
    <div className="pointer-events-none sticky bottom-0 z-30 -mt-[96px] flex justify-center pt-2 pb-[calc(env(safe-area-inset-bottom)+12px)]">
      <Link
        href={href}
        aria-label={label}
        className="ui-fab pointer-events-auto flex h-[80px] w-[80px] flex-col items-center justify-center gap-0.5 rounded-full border-4 border-white bg-burgundy text-white shadow-[0_6px_20px_rgba(0,0,0,0.3)] transition active:scale-95"
      >
        {onSpots ? (
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M3 10h18" /></svg>
        ) : (
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
        )}
        <span className="text-[11px] font-bold">{label}</span>
      </Link>
    </div>
  );
}
