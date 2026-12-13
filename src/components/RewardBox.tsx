import { GiftIcon } from "@/components/GiftIcon";

// Light rosé "Your reward" box (strong burgundy is kept for the action button), shown wherever a user can pick or start a challenge.
export function RewardBox({ label, text, className = "" }: { label: string; text: string; className?: string }) {
  if (!text) return null;
  return (
    <div className={`flex items-center gap-3 rounded-2xl bg-[#f6e8ea] px-4 py-3 text-burgundy ${className}`}>
      <GiftIcon size={22} className="shrink-0" />
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-burgundy/70">{label}</p>
        <p className="slab text-lg font-extrabold leading-snug">{text}</p>
      </div>
    </div>
  );
}
